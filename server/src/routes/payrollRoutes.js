import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import {
  generatePayroll, listPayroll, getMyPayslips, getPayslipDetail, markAsPaid
} from '../controllers/payrollController.js';

const router = express.Router();

// Employee self-service
router.get('/me',          protect, getMyPayslips);
router.get('/:id/payslip', protect, getPayslipDetail);

// Admin / HR management
router.post('/generate',   protect, authorize('SUPER_ADMIN'), generatePayroll);
router.get('/',            protect, authorize('SUPER_ADMIN', 'HR_OFFICER'), listPayroll);
router.patch('/:id/paid',  protect, authorize('SUPER_ADMIN'), markAsPaid);

export default router;
