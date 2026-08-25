import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import {
  listEmployees, getEmployee, getPrivateInfo,
  createEmployee, updateEmployee,
  getMyProfile, updateMyProfile,
  getDepartments, getDesignations, getManagers
} from '../controllers/employeeController.js';

const router = express.Router();

// Self-service routes (all authenticated roles)
router.get('/me/profile', protect, getMyProfile);
router.patch('/me/profile', protect, updateMyProfile);

// Admin / HR employee management
router.get('/',    protect, authorize('SUPER_ADMIN', 'HR_OFFICER'), listEmployees);
router.post('/',   protect, authorize('SUPER_ADMIN', 'HR_OFFICER'), createEmployee);
router.get('/:id', protect, getEmployee);
router.patch('/:id', protect, authorize('SUPER_ADMIN', 'HR_OFFICER'), updateEmployee);
router.get('/:id/private-info', protect, getPrivateInfo);

// Reference data
router.get('/ref/departments',  protect, getDepartments);
router.get('/ref/designations', protect, getDesignations);
router.get('/ref/managers',     protect, getManagers);

export default router;
