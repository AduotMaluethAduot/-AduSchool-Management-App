// Student Controller
// Handles CRUD operations for students

const { successResponse, errorResponse } = require('../utils/response');
const prisma = require('../prisma/client');

const studentController = {
  // Get all students with pagination and filtering
  getAllStudents: async (req, res) => {
    try {
      const { page = 1, limit = 10, search, classId, status } = req.query;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const where = {};
      
      if (search) {
        where.OR = [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { studentId: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ];
      }
      
      if (classId) {
        where.classId = classId;
      }
      
      if (status) {
        where.status = status;
      }

      const [students, total] = await Promise.all([
        prisma.student.findMany({
          where,
          skip,
          take: parseInt(limit),
          include: {
            class: {
              select: {
                id: true,
                name: true,
                grade: true
              }
            },
            guardian: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                phone: true,
                email: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.student.count({ where })
      ]);

      const result = {
        students,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      };
      
      return successResponse(res, 'Students retrieved successfully', result);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get student by ID
  getStudentById: async (req, res) => {
    try {
      const { id } = req.params;
      
      const student = await prisma.student.findUnique({
        where: { id },
        include: {
          class: true,
          guardian: true,
          attendances: {
            orderBy: { date: 'desc' },
            take: 10
          },
          feeRecords: {
            orderBy: { createdAt: 'desc' },
            take: 5
          }
        }
      });
      
      if (!student) {
        return errorResponse(res, 'Student not found', 404);
      }

      return successResponse(res, 'Student retrieved successfully', student);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Create new student
  createStudent: async (req, res) => {
    try {
      const studentData = req.body;
      
      // Check if student ID already exists
      const existingStudent = await prisma.student.findUnique({
        where: { studentId: studentData.studentId }
      });
      
      if (existingStudent) {
        return errorResponse(res, 'Student ID already exists', 400);
      }
      
      const newStudent = await prisma.student.create({
        data: studentData,
        include: {
          class: true,
          guardian: true
        }
      });
      
      return successResponse(res, 'Student created successfully', newStudent, 201);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Update student
  updateStudent: async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const student = await prisma.student.findUnique({
        where: { id }
      });
      
      if (!student) {
        return errorResponse(res, 'Student not found', 404);
      }
      
      const updatedStudent = await prisma.student.update({
        where: { id },
        data: updateData,
        include: {
          class: true,
          guardian: true
        }
      });
      
      return successResponse(res, 'Student updated successfully', updatedStudent);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Delete student
  deleteStudent: async (req, res) => {
    try {
      const { id } = req.params;
      
      const student = await prisma.student.findUnique({
        where: { id }
      });
      
      if (!student) {
        return errorResponse(res, 'Student not found', 404);
      }
      
      await prisma.student.delete({
        where: { id }
      });
      
      return successResponse(res, 'Student deleted successfully');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get students by class
  getStudentsByClass: async (req, res) => {
    try {
      const { classId } = req.params;
      
      const students = await prisma.student.findMany({
        where: { classId },
        include: {
          guardian: {
            select: {
              firstName: true,
              lastName: true,
              phone: true
            }
          }
        },
        orderBy: { firstName: 'asc' }
      });
      
      return successResponse(res, 'Students retrieved successfully', students);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Update student status
  updateStudentStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const updatedStudent = await prisma.student.update({
        where: { id },
        data: { status }
      });
      
      return successResponse(res, 'Student status updated successfully', updatedStudent);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }
};

module.exports = studentController;