import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import {
  getBalances, getCalendar, submitRequest, listRequests,
  approveRequest, rejectRequest, cancelRequest, getLeaveTypes
} from '../controllers/timeOffController.js';

const router = express.Router();

// Self-service employee endpoints
router.get('/balances/me', protect, getBalances);
router.get('/calendar/me', protect, getCalendar);
router.post('/',            protect, submitRequest);
router.patch('/:id/cancel', protect, cancelRequest);
router.get('/types',        protect, getLeaveTypes);

// Admin / HR management endpoints
router.get('/',             protect, authorize('SUPER_ADMIN', 'HR_OFFICER'), listRequests);
router.patch('/:id/approve',protect, authorize('SUPER_ADMIN', 'HR_OFFICER'), approveRequest);
router.patch('/:id/reject', protect, authorize('SUPER_ADMIN', 'HR_OFFICER'), rejectRequest);

export default router;
