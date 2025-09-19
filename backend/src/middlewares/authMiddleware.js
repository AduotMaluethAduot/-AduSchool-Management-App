// Authentication Middleware
// Verifies JWT tokens and protects routes

const jwt = require('jsonwebtoken');
const { errorResponse } = require('../utils/response');

const authMiddleware = (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return errorResponse(res, 'Access denied. No token provided.', 401);
    }
    
    // Extract token from "Bearer TOKEN"
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return errorResponse(res, 'Access denied. Invalid token format.', 401);
    }
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Add user info to request object
    req.user = decoded;
    
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return errorResponse(res, 'Invalid token.', 401);
    } else if (error.name === 'TokenExpiredError') {
      return errorResponse(res, 'Token expired.', 401);
    } else {
      return errorResponse(res, 'Token verification failed.', 401);
    }
  }
};

module.exports = authMiddleware;