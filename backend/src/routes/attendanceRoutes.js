// Attendance Routes
// Handles attendance tracking endpoints

const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

/**
 * @route   GET /api/attendance
 * @desc    Get attendance records with filtering
 * @access  Private (Admin/Teacher)
 */
router.get('/', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  attendanceController.getAttendance
);

/**
 * @route   POST /api/attendance
 * @desc    Mark attendance for a student
 * @access  Private (Admin/Teacher)
 */
router.post('/', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  attendanceController.markAttendance
);

/**
 * @route   POST /api/attendance/class
 * @desc    Mark attendance for entire class
 * @access  Private (Admin/Teacher)
 */
router.post('/class', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  attendanceController.markClassAttendance
);

/**
 * @route   GET /api/attendance/date
 * @desc    Get attendance by date
 * @access  Private (Admin/Teacher)
 */
router.get('/date', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  attendanceController.getAttendanceByDate
);

/**
 * @route   GET /api/attendance/student/:studentId
 * @desc    Get student attendance summary
 * @access  Private (Admin/Teacher)
 */
router.get('/student/:studentId', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  attendanceController.getStudentAttendanceSummary
);

/**
 * @route   GET /api/attendance/class/:classId
 * @desc    Get class attendance summary
 * @access  Private (Admin/Teacher)
 */
router.get('/class/:classId', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  attendanceController.getClassAttendanceSummary
);

/**
 * @route   PUT /api/attendance/:id
 * @desc    Update attendance record
 * @access  Private (Admin/Teacher)
 */
router.put('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  attendanceController.updateAttendance
);

module.exports = router;