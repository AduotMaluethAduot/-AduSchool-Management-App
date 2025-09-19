// Report Routes
// Handles report generation endpoints

const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

/**
 * @route   GET /api/reports/dashboard
 * @desc    Get dashboard statistics
 * @access  Private (Admin/Teacher)
 */
router.get('/dashboard', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  reportController.getDashboardStats
);

/**
 * @route   GET /api/reports/attendance
 * @desc    Get attendance report
 * @access  Private (Admin/Teacher)
 */
router.get('/attendance', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  reportController.getAttendanceReport
);

/**
 * @route   GET /api/reports/fee-collection
 * @desc    Get fee collection report
 * @access  Private (Admin/Teacher)
 */
router.get('/fee-collection', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  reportController.getFeeCollectionReport
);

/**
 * @route   GET /api/reports/student-performance
 * @desc    Get student performance report
 * @access  Private (Admin/Teacher)
 */
router.get('/student-performance', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  reportController.getStudentPerformanceReport
);

/**
 * @route   GET /api/reports/class-performance
 * @desc    Get class performance report
 * @access  Private (Admin/Teacher)
 */
router.get('/class-performance', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  reportController.getClassPerformanceReport
);

/**
 * @route   GET /api/reports/monthly-summary
 * @desc    Get monthly summary report
 * @access  Private (Admin/Teacher)
 */
router.get('/monthly-summary', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  reportController.getMonthlySummaryReport
);

module.exports = router;