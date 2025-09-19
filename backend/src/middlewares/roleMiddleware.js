// Role-based Access Control Middleware
// Restricts access based on user roles

const { errorResponse } = require('../utils/response');

/**
 * Role middleware factory
 * @param {Array} allowedRoles - Array of roles that can access the route
 * @returns {Function} Middleware function
 */
const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check if user exists in request (should be set by authMiddleware)
      if (!req.user) {
        return errorResponse(res, 'Access denied. User not authenticated.', 401);
      }
      
      // Check if user has required role
      if (!allowedRoles.includes(req.user.role)) {
        return errorResponse(res, 'Access denied. Insufficient permissions.', 403);
      }
      
      next();
    } catch (error) {
      return errorResponse(res, 'Role verification failed.', 500);
    }
  };
};

module.exports = roleMiddleware;