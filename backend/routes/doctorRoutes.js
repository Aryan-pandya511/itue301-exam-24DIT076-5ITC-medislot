import express from 'express';
import { getDoctors, updateDoctor } from '../controllers/doctorController.js';
import { authGuard, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getDoctors);
router.patch('/:id', authGuard, authorize('doctor', 'admin'), updateDoctor);

export default router;
