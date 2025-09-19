// Authentication Controller
// Handles user login, logout, registration, and token management

const authService = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/response');

const authController = {
  // User login
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      
      // Validate input
      if (!email || !password) {
        return errorResponse(res, 'Email and password are required', 400);
      }

      const result = await authService.login(email, password);
      
      return successResponse(res, 'Login successful', result);
    } catch (error) {
      return errorResponse(res, error.message, 401);
    }
  },

  // User registration
  register: async (req, res) => {
    try {
      const userData = req.body;
      
      const result = await authService.register(userData);
      
      return successResponse(res, 'Registration successful', result, 201);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  },

  // User logout
  logout: async (req, res) => {
    try {
      // Token blacklisting can be implemented here
      return successResponse(res, 'Logout successful');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  },

  // Refresh token
  refreshToken: async (req, res) => {
    try {
      const { refreshToken } = req.body;
      
      const result = await authService.refreshToken(refreshToken);
      
      return successResponse(res, 'Token refreshed', result);
    } catch (error) {
      return errorResponse(res, error.message, 401);
    }
  },

  // Get current user profile
  getProfile: async (req, res) => {
    try {
      const userId = req.user.id;
      
      const user = await authService.getUserProfile(userId);
      
      return successResponse(res, 'Profile retrieved', user);
    } catch (error) {
      return errorResponse(res, error.message, 404);
    }
  }
};

module.exports = authController;