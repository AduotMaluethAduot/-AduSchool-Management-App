// Class Routes
// Handles class management endpoints

const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

/**
 * @route   GET /api/classes
 * @desc    Get all classes with pagination
 * @access  Private (Admin/Teacher)
 */
router.get('/', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  classController.getAllClasses
);

/**
 * @route   GET /api/classes/:id
 * @desc    Get class by ID
 * @access  Private (Admin/Teacher)
 */
router.get('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  classController.getClassById
);

/**
 * @route   POST /api/classes
 * @desc    Create new class
 * @access  Private (Admin only)
 */
router.post('/', 
  authMiddleware, 
  roleMiddleware(['ADMIN']), 
  classController.createClass
);

/**
 * @route   PUT /api/classes/:id
 * @desc    Update class
 * @access  Private (Admin only)
 */
router.put('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN']), 
  classController.updateClass
);

/**
 * @route   DELETE /api/classes/:id
 * @desc    Delete class
 * @access  Private (Admin only)
 */
router.delete('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN']), 
  classController.deleteClass
);

/**
 * @route   PUT /api/classes/:id/teacher
 * @desc    Assign teacher to class
 * @access  Private (Admin only)
 */
router.put('/:id/teacher', 
  authMiddleware, 
  roleMiddleware(['ADMIN']), 
  classController.assignTeacher
);

/**
 * @route   GET /api/classes/teacher/:teacherId
 * @desc    Get classes by teacher
 * @access  Private (Admin/Teacher)
 */
router.get('/teacher/:teacherId', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  classController.getClassesByTeacher
);

/**
 * @route   GET /api/classes/:id/statistics
 * @desc    Get class statistics
 * @access  Private (Admin/Teacher)
 */
router.get('/:id/statistics', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  classController.getClassStatistics
);

module.exports = router;