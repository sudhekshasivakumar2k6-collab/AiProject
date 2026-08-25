import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { checkIn, checkOut, getMyAttendance, getTodayStatus, getAllAttendance } from '../controllers/attendanceController.js';

const router = express.Router();

router.post('/check-in',     protect, checkIn);
router.post('/check-out',    protect, checkOut);
router.get('/me/today',      protect, getTodayStatus);
router.get('/me',            protect, getMyAttendance);
router.get('/',              protect, authorize('SUPER_ADMIN', 'HR_OFFICER'), getAllAttendance);

export default router;
