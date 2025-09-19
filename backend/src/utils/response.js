// Response Utility
// Standardized API response formats

/**
 * Send success response
 * @param {Object} res - Express response object
 * @param {string} message - Success message
 * @param {*} data - Response data
 * @param {number} statusCode - HTTP status code (default: 200)
 */
const successResponse = (res, message, data = null, statusCode = 200) => {
  const response = {
    success: true,
    message,
    ...(data && { data })
  };

  return res.status(statusCode).json(response);
};

/**
 * Send error response
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code (default: 500)
 * @param {*} errors - Additional error details
 */
const errorResponse = (res, message, statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message,
    ...(errors && { errors })
  };

  return res.status(statusCode).json(response);
};

/**
 * Send paginated response
 * @param {Object} res - Express response object
 * @param {string} message - Success message
 * @param {Array} data - Array of data items
 * @param {Object} pagination - Pagination info
 * @param {number} statusCode - HTTP status code (default: 200)
 */
const paginatedResponse = (res, message, data, pagination, statusCode = 200) => {
  const response = {
    success: true,
    message,
    data,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.total,
      pages: pagination.pages,
      hasNext: pagination.page < pagination.pages,
      hasPrev: pagination.page > 1
    }
  };

  return res.status(statusCode).json(response);
};

/**
 * Send validation error response
 * @param {Object} res - Express response object
 * @param {Array} validationErrors - Array of validation errors
 */
const validationErrorResponse = (res, validationErrors) => {
  const response = {
    success: false,
    message: 'Validation failed',
    errors: validationErrors
  };

  return res.status(400).json(response);
};

/**
 * Send unauthorized response
 * @param {Object} res - Express response object
 * @param {string} message - Custom message (optional)
 */
const unauthorizedResponse = (res, message = 'Unauthorized access') => {
  const response = {
    success: false,
    message
  };

  return res.status(401).json(response);
};

/**
 * Send forbidden response
 * @param {Object} res - Express response object
 * @param {string} message - Custom message (optional)
 */
const forbiddenResponse = (res, message = 'Access forbidden') => {
  const response = {
    success: false,
    message
  };

  return res.status(403).json(response);
};

/**
 * Send not found response
 * @param {Object} res - Express response object
 * @param {string} message - Custom message (optional)
 */
const notFoundResponse = (res, message = 'Resource not found') => {
  const response = {
    success: false,
    message
  };

  return res.status(404).json(response);
};

module.exports = {
  successResponse,
  errorResponse,
  paginatedResponse,
  validationErrorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse
};