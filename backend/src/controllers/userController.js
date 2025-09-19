// User Controller
// Handles CRUD operations for users (teachers, admins, staff)

const userService = require('../services/userService');
const { successResponse, errorResponse } = require('../utils/response');

const userController = {
  // Get all users with pagination and filtering
  getAllUsers: async (req, res) => {
    try {
      const { page = 1, limit = 10, role, search } = req.query;
      
      const filters = {
        page: parseInt(page),
        limit: parseInt(limit),
        role,
        search
      };

      const result = await userService.getAllUsers(filters);
      
      return successResponse(res, 'Users retrieved successfully', result);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Get user by ID
  getUserById: async (req, res) => {
    try {
      const { id } = req.params;
      
      const user = await userService.getUserById(id);
      
      if (!user) {
        return errorResponse(res, 'User not found', 404);
      }

      return successResponse(res, 'User retrieved successfully', user);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Create new user
  createUser: async (req, res) => {
    try {
      const userData = req.body;
      
      const newUser = await userService.createUser(userData);
      
      return successResponse(res, 'User created successfully', newUser, 201);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Update user
  updateUser: async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const updatedUser = await userService.updateUser(id, updateData);
      
      return successResponse(res, 'User updated successfully', updatedUser);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Delete user
  deleteUser: async (req, res) => {
    try {
      const { id } = req.params;
      
      await userService.deleteUser(id);
      
      return successResponse(res, 'User deleted successfully');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Update user password
  updatePassword: async (req, res) => {
    try {
      const { id } = req.params;
      const { currentPassword, newPassword } = req.body;
      
      await userService.updatePassword(id, currentPassword, newPassword);
      
      return successResponse(res, 'Password updated successfully');
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // Get users by role
  getUsersByRole: async (req, res) => {
    try {
      const { role } = req.params;
      
      const users = await userService.getUsersByRole(role);
      
      return successResponse(res, 'Users retrieved successfully', users);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }
};

module.exports = userController;