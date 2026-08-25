import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { getSalary, saveSalary } from '../controllers/salaryController.js';

const router = express.Router({ mergeParams: true });

// Strict: SUPER_ADMIN only — enforced at both route and service levels
router.get('/',  protect, authorize('SUPER_ADMIN'), getSalary);
router.post('/', protect, authorize('SUPER_ADMIN'), saveSalary);
router.put('/',  protect, authorize('SUPER_ADMIN'), saveSalary);

export default router;
