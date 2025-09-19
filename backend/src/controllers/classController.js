// Class Controller
// Handles CRUD operations for classes and class management

const { successResponse, errorResponse } = require('../utils/response');
const prisma = require('../prisma/client');

const classController = {
  // Get all classes with pagination
  getAllClasses: async (req, res) => {
    try {
      const { page = 1, limit = 10, search, grade } = req.query;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const where = {};
      
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { grade: { contains: search, mode: 'insensitive' } }
        ];
      }
      
      if (grade) {
        where.grade = grade;
      }

      const [classes, total] = await Promise.all([
        prisma.class.findMany({
          where,
          skip,
          take: parseInt(limit),
          include: {
            teacher: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true
              }
            },
            students: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                studentId: true
              }
            },
            _count: {
              select: {
                students: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.class.count({ where })
      ]);

      const result = {
        classes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      };
      
      return successResponse(res, 'Classes retrieved successfully', result);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get class by ID
  getClassById: async (req, res) => {
    try {
      const { id } = req.params;
      
      const classData = await prisma.class.findUnique({
        where: { id },
        include: {
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          },
          students: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              studentId: true,
              email: true,
              status: true
            },
            orderBy: { firstName: 'asc' }
          },
          subjects: true,
          _count: {
            select: {
              students: true
            }
          }
        }
      });
      
      if (!classData) {
        return errorResponse(res, 'Class not found', 404);
      }

      return successResponse(res, 'Class retrieved successfully', classData);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Create new class
  createClass: async (req, res) => {
    try {
      const classData = req.body;
      
      // Check if class name already exists for the same grade
      const existingClass = await prisma.class.findFirst({
        where: {
          name: classData.name,
          grade: classData.grade
        }
      });
      
      if (existingClass) {
        return errorResponse(res, 'Class with this name already exists for this grade', 400);
      }
      
      const newClass = await prisma.class.create({
        data: classData,
        include: {
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });
      
      return successResponse(res, 'Class created successfully', newClass, 201);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Update class
  updateClass: async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const classExists = await prisma.class.findUnique({
        where: { id }
      });
      
      if (!classExists) {
        return errorResponse(res, 'Class not found', 404);
      }
      
      const updatedClass = await prisma.class.update({
        where: { id },
        data: updateData,
        include: {
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          _count: {
            select: {
              students: true
            }
          }
        }
      });
      
      return successResponse(res, 'Class updated successfully', updatedClass);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Delete class
  deleteClass: async (req, res) => {
    try {
      const { id } = req.params;
      
      const classExists = await prisma.class.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              students: true
            }
          }
        }
      });
      
      if (!classExists) {
        return errorResponse(res, 'Class not found', 404);
      }
      
      if (classExists._count.students > 0) {
        return errorResponse(res, 'Cannot delete class with enrolled students', 400);
      }
      
      await prisma.class.delete({
        where: { id }
      });
      
      return successResponse(res, 'Class deleted successfully');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Assign teacher to class
  assignTeacher: async (req, res) => {
    try {
      const { id } = req.params;
      const { teacherId } = req.body;
      
      const updatedClass = await prisma.class.update({
        where: { id },
        data: { teacherId },
        include: {
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });
      
      return successResponse(res, 'Teacher assigned successfully', updatedClass);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Get classes by teacher
  getClassesByTeacher: async (req, res) => {
    try {
      const { teacherId } = req.params;
      
      const classes = await prisma.class.findMany({
        where: { teacherId },
        include: {
          _count: {
            select: {
              students: true
            }
          }
        },
        orderBy: { name: 'asc' }
      });
      
      return successResponse(res, 'Classes retrieved successfully', classes);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get class statistics
  getClassStatistics: async (req, res) => {
    try {
      const { id } = req.params;
      
      const classStats = await prisma.class.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              students: true
            }
          },
          students: {
            select: {
              status: true
            }
          }
        }
      });
      
      if (!classStats) {
        return errorResponse(res, 'Class not found', 404);
      }
      
      const activeStudents = classStats.students.filter(s => s.status === 'ACTIVE').length;
      const inactiveStudents = classStats.students.filter(s => s.status === 'INACTIVE').length;
      
      const statistics = {
        totalStudents: classStats._count.students,
        activeStudents,
        inactiveStudents,
        capacity: classStats.capacity,
        availableSlots: classStats.capacity - classStats._count.students
      };
      
      return successResponse(res, 'Class statistics retrieved successfully', statistics);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }
};

module.exports = classController;