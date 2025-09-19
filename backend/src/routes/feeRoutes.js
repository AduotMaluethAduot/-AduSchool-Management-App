// Fee Routes
// Handles fee management and payment endpoints

const express = require('express');
const router = express.Router();
const feeController = require('../controllers/feeController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

/**
 * @route   GET /api/fees
 * @desc    Get all fee records with filtering
 * @access  Private (Admin/Teacher)
 */
router.get('/', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  feeController.getAllFeeRecords
);

/**
 * @route   GET /api/fees/:id
 * @desc    Get fee record by ID
 * @access  Private (Admin/Teacher)
 */
router.get('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  feeController.getFeeRecordById
);

/**
 * @route   POST /api/fees
 * @desc    Create new fee record
 * @access  Private (Admin/Teacher)
 */
router.post('/', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  feeController.createFeeRecord
);

/**
 * @route   POST /api/fees/class
 * @desc    Create fee records for entire class
 * @access  Private (Admin/Teacher)
 */
router.post('/class', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  feeController.createClassFeeRecords
);

/**
 * @route   POST /api/fees/payment
 * @desc    Record payment
 * @access  Private (Admin/Teacher)
 */
router.post('/payment', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  feeController.recordPayment
);

/**
 * @route   GET /api/fees/student/:studentId
 * @desc    Get student fee summary
 * @access  Private (Admin/Teacher)
 */
router.get('/student/:studentId', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  feeController.getStudentFeeSummary
);

/**
 * @route   GET /api/fees/overdue
 * @desc    Get overdue fees
 * @access  Private (Admin/Teacher)
 */
router.get('/overdue', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  feeController.getOverdueFees
);

/**
 * @route   PUT /api/fees/:id
 * @desc    Update fee record
 * @access  Private (Admin/Teacher)
 */
router.put('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  feeController.updateFeeRecord
);

/**
 * @route   DELETE /api/fees/:id
 * @desc    Delete fee record
 * @access  Private (Admin only)
 */
router.delete('/:id', 
  authMiddleware, 
  roleMiddleware(['ADMIN']), 
  feeController.deleteFeeRecord
);

/**
 * @route   GET /api/fees/reports/collection
 * @desc    Get fee collection report
 * @access  Private (Admin/Teacher)
 */
router.get('/reports/collection', 
  authMiddleware, 
  roleMiddleware(['ADMIN', 'TEACHER']), 
  feeController.getFeeCollectionReport
);

module.exports = router;