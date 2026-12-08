import mongoose from 'mongoose';

const allowedSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export function validateAppointment(request, response, next) {
  const { doctorId, date, timeSlot, visitType } = request.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return response.status(400).json({ success: false, message: 'A valid doctorId is required.' });
  }

  if (!date || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return response.status(400).json({ success: false, message: 'Date must be in YYYY-MM-DD format.' });
  }

  const dateParts = date.split('-').map(Number);
  const selectedDate = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]));
  const today = new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

  if (Number.isNaN(selectedDate.getTime()) || selectedDate.toISOString().slice(0, 10) !== date) {
    return response.status(400).json({ success: false, message: 'Please provide a valid appointment date.' });
  }

  if (selectedDate < todayUtc) {
    return response.status(400).json({ success: false, message: 'Appointment date cannot be in the past.' });
  }

  if (!allowedSlots.includes(timeSlot)) {
    return response.status(400).json({ success: false, message: 'Please select a valid time slot.' });
  }

  if (!['in-person', 'video'].includes(visitType)) {
    return response.status(400).json({ success: false, message: 'Visit type must be in-person or video.' });
  }

  request.appointmentDate = selectedDate;
  next();
}
