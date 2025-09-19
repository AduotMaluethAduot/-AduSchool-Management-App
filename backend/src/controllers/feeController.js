// Fee Controller
// Handles student fee management, payments, and financial records

const { successResponse, errorResponse } = require('../utils/response');
const prisma = require('../prisma/client');

const feeController = {
  // Get all fee records with filtering
  getAllFeeRecords: async (req, res) => {
    try {
      const { 
        page = 1, 
        limit = 10, 
        studentId, 
        status, 
        feeType,
        startDate,
        endDate,
        classId 
      } = req.query;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const where = {};
      
      if (studentId) {
        where.studentId = studentId;
      }
      
      if (status) {
        where.status = status;
      }
      
      if (feeType) {
        where.feeType = feeType;
      }
      
      if (classId) {
        where.student = {
          classId: classId
        };
      }
      
      if (startDate && endDate) {
        where.dueDate = {
          gte: new Date(startDate),
          lte: new Date(endDate)
        };
      }

      const [feeRecords, total] = await Promise.all([
        prisma.feeRecord.findMany({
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
                    name: true,
                    grade: true
                  }
                }
              }
            },
            payments: {
              orderBy: { createdAt: 'desc' }
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.feeRecord.count({ where })
      ]);

      const result = {
        feeRecords,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      };
      
      return successResponse(res, 'Fee records retrieved successfully', result);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get fee record by ID
  getFeeRecordById: async (req, res) => {
    try {
      const { id } = req.params;
      
      const feeRecord = await prisma.feeRecord.findUnique({
        where: { id },
        include: {
          student: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              studentId: true,
              email: true,
              class: {
                select: {
                  name: true,
                  grade: true
                }
              },
              guardian: {
                select: {
                  firstName: true,
                  lastName: true,
                  phone: true,
                  email: true
                }
              }
            }
          },
          payments: {
            orderBy: { createdAt: 'desc' }
          }
        }
      });
      
      if (!feeRecord) {
        return errorResponse(res, 'Fee record not found', 404);
      }

      return successResponse(res, 'Fee record retrieved successfully', feeRecord);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Create new fee record
  createFeeRecord: async (req, res) => {
    try {
      const feeData = req.body;
      
      const newFeeRecord = await prisma.feeRecord.create({
        data: {
          ...feeData,
          dueDate: new Date(feeData.dueDate)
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
      
      return successResponse(res, 'Fee record created successfully', newFeeRecord, 201);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Create fee records for entire class
  createClassFeeRecords: async (req, res) => {
    try {
      const { classId, feeType, amount, dueDate, description, academicYear } = req.body;
      
      // Get all active students in the class
      const students = await prisma.student.findMany({
        where: {
          classId: classId,
          status: 'ACTIVE'
        },
        select: {
          id: true
        }
      });
      
      const feeRecords = [];
      
      for (const student of students) {
        const feeRecord = await prisma.feeRecord.create({
          data: {
            studentId: student.id,
            feeType,
            amount: parseFloat(amount),
            dueDate: new Date(dueDate),
            description,
            academicYear,
            status: 'PENDING'
          }
        });
        feeRecords.push(feeRecord);
      }
      
      return successResponse(res, `Fee records created for ${feeRecords.length} students`, feeRecords, 201);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Record payment
  recordPayment: async (req, res) => {
    try {
      const { feeRecordId, amount, paymentMethod, transactionId, remarks } = req.body;
      
      // Get fee record
      const feeRecord = await prisma.feeRecord.findUnique({
        where: { id: feeRecordId }
      });
      
      if (!feeRecord) {
        return errorResponse(res, 'Fee record not found', 404);
      }
      
      const paidAmount = parseFloat(amount);
      
      // Create payment record
      const payment = await prisma.payment.create({
        data: {
          feeRecordId,
          amount: paidAmount,
          paymentMethod,
          transactionId,
          remarks,
          paymentDate: new Date()
        }
      });
      
      // Calculate total paid amount
      const totalPaid = await prisma.payment.aggregate({
        where: { feeRecordId },
        _sum: { amount: true }
      });
      
      const totalPaidAmount = totalPaid._sum.amount || 0;
      const remainingAmount = feeRecord.amount - totalPaidAmount;
      
      // Update fee record status
      let newStatus = 'PENDING';
      if (remainingAmount <= 0) {
        newStatus = 'PAID';
      } else if (totalPaidAmount > 0) {
        newStatus = 'PARTIAL';
      }
      
      const updatedFeeRecord = await prisma.feeRecord.update({
        where: { id: feeRecordId },
        data: {
          status: newStatus,
          paidAmount: totalPaidAmount,
          remainingAmount: Math.max(0, remainingAmount)
        },
        include: {
          student: {
            select: {
              firstName: true,
              lastName: true,
              studentId: true
            }
          },
          payments: true
        }
      });
      
      return successResponse(res, 'Payment recorded successfully', {
        payment,
        feeRecord: updatedFeeRecord
      }, 201);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Get student fee summary
  getStudentFeeSummary: async (req, res) => {
    try {
      const { studentId } = req.params;
      const { academicYear } = req.query;
      
      const where = { studentId };
      if (academicYear) {
        where.academicYear = academicYear;
      }
      
      const feeRecords = await prisma.feeRecord.findMany({
        where,
        include: {
          payments: true
        },
        orderBy: { dueDate: 'desc' }
      });
      
      const summary = {
        totalFees: 0,
        totalPaid: 0,
        totalPending: 0,
        overdueFees: 0,
        recordCount: {
          total: feeRecords.length,
          paid: 0,
          pending: 0,
          partial: 0,
          overdue: 0
        }
      };
      
      const currentDate = new Date();
      
      feeRecords.forEach(record => {
        summary.totalFees += record.amount;
        summary.totalPaid += record.paidAmount || 0;
        
        if (record.status === 'PAID') {
          summary.recordCount.paid++;
        } else if (record.status === 'PENDING') {
          summary.recordCount.pending++;
          if (record.dueDate < currentDate) {
            summary.recordCount.overdue++;
            summary.overdueFees += (record.amount - (record.paidAmount || 0));
          }
        } else if (record.status === 'PARTIAL') {
          summary.recordCount.partial++;
          if (record.dueDate < currentDate) {
            summary.recordCount.overdue++;
            summary.overdueFees += (record.amount - (record.paidAmount || 0));
          }
        }
      });
      
      summary.totalPending = summary.totalFees - summary.totalPaid;
      
      return successResponse(res, 'Student fee summary retrieved successfully', {
        summary,
        feeRecords
      });
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get overdue fees
  getOverdueFees: async (req, res) => {
    try {
      const { page = 1, limit = 10, classId } = req.query;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      const currentDate = new Date();
      
      const where = {
        dueDate: { lt: currentDate },
        status: { in: ['PENDING', 'PARTIAL'] }
      };
      
      if (classId) {
        where.student = {
          classId: classId
        };
      }
      
      const [overdueRecords, total] = await Promise.all([
        prisma.feeRecord.findMany({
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
                    name: true,
                    grade: true
                  }
                },
                guardian: {
                  select: {
                    phone: true,
                    email: true
                  }
                }
              }
            }
          },
          orderBy: { dueDate: 'asc' }
        }),
        prisma.feeRecord.count({ where })
      ]);
      
      const result = {
        overdueRecords,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      };
      
      return successResponse(res, 'Overdue fees retrieved successfully', result);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Update fee record
  updateFeeRecord: async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      if (updateData.dueDate) {
        updateData.dueDate = new Date(updateData.dueDate);
      }
      
      const updatedFeeRecord = await prisma.feeRecord.update({
        where: { id },
        data: updateData,
        include: {
          student: {
            select: {
              firstName: true,
              lastName: true,
              studentId: true
            }
          },
          payments: true
        }
      });
      
      return successResponse(res, 'Fee record updated successfully', updatedFeeRecord);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Delete fee record
  deleteFeeRecord: async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if there are any payments
      const paymentsCount = await prisma.payment.count({
        where: { feeRecordId: id }
      });
      
      if (paymentsCount > 0) {
        return errorResponse(res, 'Cannot delete fee record with existing payments', 400);
      }
      
      await prisma.feeRecord.delete({
        where: { id }
      });
      
      return successResponse(res, 'Fee record deleted successfully');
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
        feeTypes: {}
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
      });
      
      return successResponse(res, 'Fee collection report generated successfully', {
        summary,
        payments
      });
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }
};

module.exports = feeController;