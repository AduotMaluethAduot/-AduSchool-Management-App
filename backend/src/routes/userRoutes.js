// User Routes
// Handles user management endpoints

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

/**
 * @route   GET /api/users
 * @desc    Get all users with pagination and filtering
 * @access  Private (Admin/Teacher)
 */
router.get('/', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  userController.getAllUsers
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get('/:id', 
  authMiddleware, 
  userController.getUserById
);

/**
 * @route   POST /api/users
 * @desc    Create new user
 * @access  Private (Admin only)
 */
router.post('/', 
  authMiddleware, 
  roleMiddleware(['ADMIN']), 
  userController.createUser
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Private (Admin or own profile)
 */
router.put('/:id', 
  authMiddleware, 
  userController.updateUser
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Private (Admin only)
 */
router.delete('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN']), 
  userController.deleteUser
);

/**
 * @route   PUT /api/users/:id/password
 * @desc    Update user password
 * @access  Private
 */
router.put('/:id/password', 
  authMiddleware, 
  userController.updatePassword
);

/**
 * @route   GET /api/users/role/:role
 * @desc    Get users by role
 * @access  Private (Admin/Teacher)
 */
router.get('/role/:role', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  userController.getUsersByRole
);

module.exports = router;