// Attendance Controller
// Handles student attendance tracking and reporting

const { successResponse, errorResponse } = require('../utils/response');
const prisma = require('../prisma/client');

const attendanceController = {
  // Get attendance records with filtering
  getAttendance: async (req, res) => {
    try {
      const { 
        page = 1, 
        limit = 10, 
        studentId, 
        classId, 
        date, 
        status,
        startDate,
        endDate 
      } = req.query;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const where = {};
      
      if (studentId) {
        where.studentId = studentId;
      }
      
      if (classId) {
        where.student = {
          classId: classId
        };
      }
      
      if (date) {
        where.date = new Date(date);
      }
      
      if (startDate && endDate) {
        where.date = {
          gte: new Date(startDate),
          lte: new Date(endDate)
        };
      }
      
      if (status) {
        where.status = status;
      }

      const [attendanceRecords, total] = await Promise.all([
        prisma.attendance.findMany({
          where,
          skip,
          take: parseInt(limit),
          include: {
            student: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                studentId: true,
                class: {
                  select: {
                    id: true,
                    name: true,
                    grade: true
                  }
                }
              }
            }
          },
          orderBy: { date: 'desc' }
        }),
        prisma.attendance.count({ where })
      ]);

      const result = {
        attendanceRecords,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      };
      
      return successResponse(res, 'Attendance records retrieved successfully', result);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Mark attendance for a student
  markAttendance: async (req, res) => {
    try {
      const { studentId, date, status, remarks } = req.body;
      
      // Check if attendance already exists for this student and date
      const existingAttendance = await prisma.attendance.findFirst({
        where: {
          studentId,
          date: new Date(date)
        }
      });
      
      if (existingAttendance) {
        // Update existing attendance
        const updatedAttendance = await prisma.attendance.update({
          where: { id: existingAttendance.id },
          data: {
            status,
            remarks,
            updatedAt: new Date()
          },
          include: {
            student: {
              select: {
                firstName: true,
                lastName: true,
                studentId: true
              }
            }
          }
        });
        
        return successResponse(res, 'Attendance updated successfully', updatedAttendance);
      } else {
        // Create new attendance record
        const newAttendance = await prisma.attendance.create({
          data: {
            studentId,
            date: new Date(date),
            status,
            remarks
          },
          include: {
            student: {
              select: {
                firstName: true,
                lastName: true,
                studentId: true
              }
            }
          }
        });
        
        return successResponse(res, 'Attendance marked successfully', newAttendance, 201);
      }
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Mark attendance for entire class
  markClassAttendance: async (req, res) => {
    try {
      const { classId, date, attendanceData } = req.body;
      
      // attendanceData should be an array of { studentId, status, remarks }
      const attendanceRecords = [];
      
      for (const record of attendanceData) {
        const { studentId, status, remarks } = record;
        
        // Check if attendance already exists
        const existingAttendance = await prisma.attendance.findFirst({
          where: {
            studentId,
            date: new Date(date)
          }
        });
        
        if (existingAttendance) {
          // Update existing
          const updated = await prisma.attendance.update({
            where: { id: existingAttendance.id },
            data: {
              status,
              remarks,
              updatedAt: new Date()
            }
          });
          attendanceRecords.push(updated);
        } else {
          // Create new
          const created = await prisma.attendance.create({
            data: {
              studentId,
              date: new Date(date),
              status,
              remarks
            }
          });
          attendanceRecords.push(created);
        }
      }
      
      return successResponse(res, 'Class attendance marked successfully', attendanceRecords);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Get attendance by date
  getAttendanceByDate: async (req, res) => {
    try {
      const { date, classId } = req.query;
      
      const where = {
        date: new Date(date)
      };
      
      if (classId) {
        where.student = {
          classId: classId
        };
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
        orderBy: {
          student: {
            firstName: 'asc'
          }
        }
      });
      
      return successResponse(res, 'Attendance records retrieved successfully', attendanceRecords);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get student attendance summary
  getStudentAttendanceSummary: async (req, res) => {
    try {
      const { studentId } = req.params;
      const { startDate, endDate } = req.query;
      
      const where = {
        studentId
      };
      
      if (startDate && endDate) {
        where.date = {
          gte: new Date(startDate),
          lte: new Date(endDate)
        };
      }
      
      const attendanceRecords = await prisma.attendance.findMany({
        where,
        orderBy: { date: 'desc' }
      });
      
      const summary = {
        totalDays: attendanceRecords.length,
        present: attendanceRecords.filter(r => r.status === 'PRESENT').length,
        absent: attendanceRecords.filter(r => r.status === 'ABSENT').length,
        late: attendanceRecords.filter(r => r.status === 'LATE').length,
        excused: attendanceRecords.filter(r => r.status === 'EXCUSED').length
      };
      
      summary.attendancePercentage = summary.totalDays > 0 
        ? ((summary.present + summary.late) / summary.totalDays * 100).toFixed(2)
        : 0;
      
      const result = {
        summary,
        records: attendanceRecords
      };
      
      return successResponse(res, 'Attendance summary retrieved successfully', result);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get class attendance summary
  getClassAttendanceSummary: async (req, res) => {
    try {
      const { classId } = req.params;
      const { startDate, endDate } = req.query;
      
      const dateFilter = {};
      if (startDate && endDate) {
        dateFilter.date = {
          gte: new Date(startDate),
          lte: new Date(endDate)
        };
      }
      
      const attendanceRecords = await prisma.attendance.findMany({
        where: {
          student: {
            classId: classId
          },
          ...dateFilter
        },
        include: {
          student: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              studentId: true
            }
          }
        }
      });
      
      // Group by student
      const studentSummaries = {};
      
      attendanceRecords.forEach(record => {
        const studentId = record.student.id;
        
        if (!studentSummaries[studentId]) {
          studentSummaries[studentId] = {
            student: record.student,
            totalDays: 0,
            present: 0,
            absent: 0,
            late: 0,
            excused: 0
          };
        }
        
        const summary = studentSummaries[studentId];
        summary.totalDays++;
        
        switch (record.status) {
          case 'PRESENT':
            summary.present++;
            break;
          case 'ABSENT':
            summary.absent++;
            break;
          case 'LATE':
            summary.late++;
            break;
          case 'EXCUSED':
            summary.excused++;
            break;
        }
      });
      
      // Calculate attendance percentage for each student
      Object.values(studentSummaries).forEach(summary => {
        summary.attendancePercentage = summary.totalDays > 0 
          ? ((summary.present + summary.late) / summary.totalDays * 100).toFixed(2)
          : 0;
      });
      
      return successResponse(res, 'Class attendance summary retrieved successfully', Object.values(studentSummaries));
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Update attendance record
  updateAttendance: async (req, res) => {
    try {
      const { id } = req.params;
      const { status, remarks } = req.body;
      
      const updatedAttendance = await prisma.attendance.update({
        where: { id },
        data: {
          status,
          remarks,
          updatedAt: new Date()
        },
        include: {
          student: {
            select: {
              firstName: true,
              lastName: true,
              studentId: true
            }
          }
        }
      });
      
      return successResponse(res, 'Attendance updated successfully', updatedAttendance);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }
};

module.exports = attendanceController;