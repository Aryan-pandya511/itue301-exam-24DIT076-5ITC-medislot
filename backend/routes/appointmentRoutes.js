import express from 'express';
import { authGuard, authorize } from '../middleware/auth.js';
import { validateAppointment } from '../middleware/validateAppointment.js';
import {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
} from '../controllers/appointmentController.js';

const router = express.Router();

router.post('/', authGuard, authorize('patient', 'admin'), validateAppointment, createAppointment);
router.get('/my', authGuard, authorize('patient', 'admin'), getMyAppointments);
router.patch('/:id/cancel', authGuard, authorize('patient', 'admin'), cancelAppointment);
router.patch('/:id/status', authGuard, authorize('doctor', 'admin'), updateAppointmentStatus);

export default router;
