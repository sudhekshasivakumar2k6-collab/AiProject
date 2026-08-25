import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getDocuments, addDocument, deleteDocument } from '../controllers/notificationController.js';

const router = express.Router();
router.get('/:employeeId', protect, getDocuments);
router.post('/',            protect, addDocument);
router.delete('/:id',       protect, deleteDocument);
export default router;
