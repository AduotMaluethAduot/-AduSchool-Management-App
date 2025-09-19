// Report Controller
// Handles generation of various reports and analytics

const { successResponse, errorResponse } = require('../utils/response');
const prisma = require('../prisma/client');

const reportController = {
  // Get dashboard statistics
  getDashboardStats: async (req, res) => {
    try {
      const currentDate = new Date();
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const startOfYear = new Date(currentDate.getFullYear(), 0, 1);
      
      // Parallel queries for better performance
      const [
        totalStudents,
        activeStudents,
        totalClasses,
        totalTeachers,
        todayAttendance,
        monthlyCollection,
        yearlyCollection,
        pendingFees,
        overdueFees
      ] = await Promise.all([
        // Total students
        prisma.student.count(),
        
        // Active students
        prisma.student.count({
          where: { status: 'ACTIVE' }
        }),
        
        // Total classes
        prisma.class.count(),
        
        // Total teachers (assuming users with role 'TEACHER')
        prisma.user.count({
          where: { role: 'TEACHER' }
        }),
        
        // Today's attendance
        prisma.attendance.count({
          where: {
            date: {
              gte: new Date(currentDate.setHours(0, 0, 0, 0)),
              lt: new Date(currentDate.setHours(23, 59, 59, 999))
            }
          }
        }),
        
        // Monthly fee collection
        prisma.payment.aggregate({
          where: {
            paymentDate: {
              gte: startOfMonth
            }
          },
          _sum: { amount: true }
        }),
        
        // Yearly fee collection
        prisma.payment.aggregate({
          where: {
            paymentDate: {
              gte: startOfYear
            }
          },
          _sum: { amount: true }
        }),
        
        // Pending fees
        prisma.feeRecord.count({
          where: {
            status: { in: ['PENDING', 'PARTIAL'] }
          }
        }),
        
        // Overdue fees
        prisma.feeRecord.count({
          where: {
            status: { in: ['PENDING', 'PARTIAL'] },
            dueDate: { lt: currentDate }
          }
        })
      ]);
      
      const stats = {
        students: {
          total: totalStudents,
          active: activeStudents,
          inactive: totalStudents - activeStudents
        },
        classes: {
          total: totalClasses
        },
        teachers: {
          total: totalTeachers
        },
        attendance: {
          today: todayAttendance
        },
        fees: {
          monthlyCollection: monthlyCollection._sum.amount || 0,
          yearlyCollection: yearlyCollection._sum.amount || 0,
          pendingFees,
          overdueFees
        }
      };
      
      return successResponse(res, 'Dashboard statistics retrieved successfully', stats);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get attendance report
  getAttendanceReport: async (req, res) => {
    try {
      const { startDate, endDate, classId, studentId } = req.query;
      
      if (!startDate || !endDate) {
        return errorResponse(res, 'Start date and end date are required', 400);
      }
      
      const where = {
        date: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      };
      
      if (classId) {
        where.student = {
          classId: classId
        };
      }
      
      if (studentId) {
        where.studentId = studentId;
      }
      
      const attendanceRecords = await prisma.attendance.findMany({
        where,
        include: {
          student: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              studentId: true,
              class: {
                select: {
                  name: true,
                  grade: true
                }
              }
            }
          }
        },
        orderBy: [
          { date: 'desc' },
          { student: { firstName: 'asc' } }
        ]
      });
      
      // Generate summary
      const summary = {
        totalRecords: attendanceRecords.length,
        present: attendanceRecords.filter(r => r.status === 'PRESENT').length,
        absent: attendanceRecords.filter(r => r.status === 'ABSENT').length,
        late: attendanceRecords.filter(r => r.status === 'LATE').length,
        excused: attendanceRecords.filter(r => r.status === 'EXCUSED').length
      };
      
      summary.attendanceRate = summary.totalRecords > 0 
        ? ((summary.present + summary.late) / summary.totalRecords * 100).toFixed(2)
        : 0;
      
      return successResponse(res, 'Attendance report generated successfully', {
        summary,
        records: attendanceRecords
      });
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get fee collection report
  getFeeCollectionReport: async (req, res) => {
    try {
      const { startDate, endDate, classId, feeType } = req.query;
      
      const where = {};
      
      if (startDate && endDate) {
        where.paymentDate = {
          gte: new Date(startDate),
          lte: new Date(endDate)
        };
      }
      
      if (classId) {
        where.feeRecord = {
          student: {
            classId: classId
          }
        };
      }
      
      if (feeType) {
        where.feeRecord = {
          ...where.feeRecord,
          feeType: feeType
        };
      }
      
      const payments = await prisma.payment.findMany({
        where,
        include: {
          feeRecord: {
            include: {
              student: {
                select: {
                  firstName: true,
                  lastName: true,
                  studentId: true,
                  class: {
                    select: {
                      name: true,
                      grade: true
                    }
                  }
                }
              }
            }
          }
        },
        orderBy: { paymentDate: 'desc' }
      });
      
      const summary = {
        totalAmount: payments.reduce((sum, payment) => sum + payment.amount, 0),
        totalTransactions: payments.length,
        paymentMethods: {},
        feeTypes: {},
        dailyCollection: {}
      };
      
      payments.forEach(payment => {
        // Group by payment method
        if (!summary.paymentMethods[payment.paymentMethod]) {
          summary.paymentMethods[payment.paymentMethod] = {
            count: 0,
            amount: 0
          };
        }
        summary.paymentMethods[payment.paymentMethod].count++;
        summary.paymentMethods[payment.paymentMethod].amount += payment.amount;
        
        // Group by fee type
        const feeType = payment.feeRecord.feeType;
        if (!summary.feeTypes[feeType]) {
          summary.feeTypes[feeType] = {
            count: 0,
            amount: 0
          };
        }
        summary.feeTypes[feeType].count++;
        summary.feeTypes[feeType].amount += payment.amount;
        
        // Group by date
        const paymentDate = payment.paymentDate.toISOString().split('T')[0];
        if (!summary.dailyCollection[paymentDate]) {
          summary.dailyCollection[paymentDate] = {
            count: 0,
            amount: 0
          };
        }
        summary.dailyCollection[paymentDate].count++;
        summary.dailyCollection[paymentDate].amount += payment.amount;
      });
      
      return successResponse(res, 'Fee collection report generated successfully', {
        summary,
        payments
      });
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get student performance report
  getStudentPerformanceReport: async (req, res) => {
    try {
      const { studentId, academicYear } = req.query;
      
      if (!studentId) {
        return errorResponse(res, 'Student ID is required', 400);
      }
      
      // Get student details
      const student = await prisma.student.findUnique({
        where: { id: studentId },
        include: {
          class: true,
          guardian: true
        }
      });
      
      if (!student) {
        return errorResponse(res, 'Student not found', 404);
      }
      
      const where = { studentId };
      if (academicYear) {
        where.academicYear = academicYear;
      }
      
      // Get attendance summary
      const attendanceRecords = await prisma.attendance.findMany({
        where: {
          studentId,
          date: {
            gte: academicYear ? new Date(`${academicYear}-01-01`) : new Date(new Date().getFullYear(), 0, 1),
            lte: academicYear ? new Date(`${academicYear}-12-31`) : new Date()
          }
        }
      });
      
      const attendanceSummary = {
        totalDays: attendanceRecords.length,
        present: attendanceRecords.filter(r => r.status === 'PRESENT').length,
        absent: attendanceRecords.filter(r => r.status === 'ABSENT').length,
        late: attendanceRecords.filter(r => r.status === 'LATE').length,
        excused: attendanceRecords.filter(r => r.status === 'EXCUSED').length
      };
      
      attendanceSummary.attendancePercentage = attendanceSummary.totalDays > 0 
        ? ((attendanceSummary.present + attendanceSummary.late) / attendanceSummary.totalDays * 100).toFixed(2)
        : 0;
      
      // Get fee summary
      const feeRecords = await prisma.feeRecord.findMany({
        where,
        include: {
          payments: true
        }
      });
      
      const feeSummary = {
        totalFees: feeRecords.reduce((sum, record) => sum + record.amount, 0),
        totalPaid: feeRecords.reduce((sum, record) => sum + (record.paidAmount || 0), 0),
        pending: feeRecords.filter(r => r.status === 'PENDING').length,
        overdue: feeRecords.filter(r => r.status === 'PENDING' && r.dueDate < new Date()).length
      };
      
      feeSummary.totalOutstanding = feeSummary.totalFees - feeSummary.totalPaid;
      
      const report = {
        student,
        academicYear: academicYear || new Date().getFullYear().toString(),
        attendance: attendanceSummary,
        fees: feeSummary,
        generatedAt: new Date()
      };
      
      return successResponse(res, 'Student performance report generated successfully', report);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get class performance report
  getClassPerformanceReport: async (req, res) => {
    try {
      const { classId, academicYear } = req.query;
      
      if (!classId) {
        return errorResponse(res, 'Class ID is required', 400);
      }
      
      // Get class details
      const classData = await prisma.class.findUnique({
        where: { id: classId },
        include: {
          teacher: true,
          students: {
            where: { status: 'ACTIVE' }
          }
        }
      });
      
      if (!classData) {
        return errorResponse(res, 'Class not found', 404);
      }
      
      const studentIds = classData.students.map(s => s.id);
      
      // Get attendance data
      const attendanceRecords = await prisma.attendance.findMany({
        where: {
          studentId: { in: studentIds },
          date: {
            gte: academicYear ? new Date(`${academicYear}-01-01`) : new Date(new Date().getFullYear(), 0, 1),
            lte: academicYear ? new Date(`${academicYear}-12-31`) : new Date()
          }
        }
      });
      
      const attendanceSummary = {
        totalRecords: attendanceRecords.length,
        present: attendanceRecords.filter(r => r.status === 'PRESENT').length,
        absent: attendanceRecords.filter(r => r.status === 'ABSENT').length,
        late: attendanceRecords.filter(r => r.status === 'LATE').length,
        excused: attendanceRecords.filter(r => r.status === 'EXCUSED').length
      };
      
      attendanceSummary.classAttendanceRate = attendanceSummary.totalRecords > 0 
        ? ((attendanceSummary.present + attendanceSummary.late) / attendanceSummary.totalRecords * 100).toFixed(2)
        : 0;
      
      // Get fee data
      const feeRecords = await prisma.feeRecord.findMany({
        where: {
          studentId: { in: studentIds },
          academicYear: academicYear || new Date().getFullYear().toString()
        }
      });
      
      const feeSummary = {
        totalFees: feeRecords.reduce((sum, record) => sum + record.amount, 0),
        totalCollected: feeRecords.reduce((sum, record) => sum + (record.paidAmount || 0), 0),
        pendingRecords: feeRecords.filter(r => r.status === 'PENDING').length,
        overdueRecords: feeRecords.filter(r => r.status === 'PENDING' && r.dueDate < new Date()).length
      };
      
      feeSummary.collectionRate = feeSummary.totalFees > 0 
        ? (feeSummary.totalCollected / feeSummary.totalFees * 100).toFixed(2)
        : 0;
      
      const report = {
        class: classData,
        academicYear: academicYear || new Date().getFullYear().toString(),
        studentsCount: classData.students.length,
        attendance: attendanceSummary,
        fees: feeSummary,
        generatedAt: new Date()
      };
      
      return successResponse(res, 'Class performance report generated successfully', report);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get monthly summary report
  getMonthlySummaryReport: async (req, res) => {
    try {
      const { month, year } = req.query;
      
      const currentDate = new Date();
      const targetMonth = month ? parseInt(month) - 1 : currentDate.getMonth();
      const targetYear = year ? parseInt(year) : currentDate.getFullYear();
      
      const startDate = new Date(targetYear, targetMonth, 1);
      const endDate = new Date(targetYear, targetMonth + 1, 0);
      
      // Get monthly statistics
      const [
        monthlyPayments,
        monthlyAttendance,
        newStudents,
        activeClasses
      ] = await Promise.all([
        // Monthly payments
        prisma.payment.aggregate({
          where: {
            paymentDate: {
              gte: startDate,
              lte: endDate
            }
          },
          _sum: { amount: true },
          _count: true
        }),
        
        // Monthly attendance
        prisma.attendance.findMany({
          where: {
            date: {
              gte: startDate,
              lte: endDate
            }
          }
        }),
        
        // New students this month
        prisma.student.count({
          where: {
            createdAt: {
              gte: startDate,
              lte: endDate
            }
          }
        }),
        
        // Active classes
        prisma.class.count({
          where: {
            status: 'ACTIVE'
          }
        })
      ]);
      
      const attendanceSummary = {
        totalRecords: monthlyAttendance.length,
        present: monthlyAttendance.filter(r => r.status === 'PRESENT').length,
        absent: monthlyAttendance.filter(r => r.status === 'ABSENT').length,
        late: monthlyAttendance.filter(r => r.status === 'LATE').length
      };
      
      const report = {
        period: {
          month: targetMonth + 1,
          year: targetYear,
          startDate,
          endDate
        },
        payments: {
          totalAmount: monthlyPayments._sum.amount || 0,
          totalTransactions: monthlyPayments._count
        },
        attendance: attendanceSummary,
        students: {
          newRegistrations: newStudents
        },
        classes: {
          active: activeClasses
        },
        generatedAt: new Date()
      };
      
      return successResponse(res, 'Monthly summary report generated successfully', report);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }
};

module.exports = reportController;