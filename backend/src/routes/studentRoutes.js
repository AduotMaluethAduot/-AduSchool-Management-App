// Student Routes
// Handles student management endpoints

const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

/**
 * @route   GET /api/students
 * @desc    Get all students with pagination and filtering
 * @access  Private (Admin/Teacher)
 */
router.get('/', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  studentController.getAllStudents
);

/**
 * @route   GET /api/students/:id
 * @desc    Get student by ID
 * @access  Private (Admin/Teacher)
 */
router.get('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  studentController.getStudentById
);

/**
 * @route   POST /api/students
 * @desc    Create new student
 * @access  Private (Admin/Teacher)
 */
router.post('/', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  studentController.createStudent
);

/**
 * @route   PUT /api/students/:id
 * @desc    Update student
 * @access  Private (Admin/Teacher)
 */
router.put('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  studentController.updateStudent
);

/**
 * @route   DELETE /api/students/:id
 * @desc    Delete student
 * @access  Private (Admin only)
 */
router.delete('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN']), 
  studentController.deleteStudent
);

/**
 * @route   GET /api/students/class/:classId
 * @desc    Get students by class
 * @access  Private (Admin/Teacher)
 */
router.get('/class/:classId', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  studentController.getStudentsByClass
);

/**
 * @route   PUT /api/students/:id/status
 * @desc    Update student status
 * @access  Private (Admin/Teacher)
 */
router.put('/:id/status', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  studentController.updateStudentStatus
);

module.exports = router;