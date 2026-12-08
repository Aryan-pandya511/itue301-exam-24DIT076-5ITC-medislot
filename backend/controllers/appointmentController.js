import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import appointmentEvents from '../events/appointmentEvents.js';

function generateAppointmentNumber() {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `MS${Date.now()}${digits}`;
}

export async function createAppointment(request, response, next) {
  try {
    const doctor = await Doctor.findById(request.body.doctorId);
    if (!doctor) {
      return response.status(404).json({ success: false, message: 'Doctor not found.' });
    }
    if (!doctor.isAvailable) {
      return response.status(400).json({ success: false, message: 'This doctor is currently unavailable.' });
    }

    const existingAppointment = await Appointment.findOne({
      doctorId: doctor._id,
      date: request.appointmentDate,
      timeSlot: request.body.timeSlot,
      status: { $ne: 'cancelled' }
    });

    if (existingAppointment) {
      return response.status(409).json({
        success: false,
        message: 'This slot is already booked. Please select another time.'
      });
    }

    const fee = request.body.visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNumber(),
      patientId: request.user._id,
      doctorId: doctor._id,
      date: request.appointmentDate,
      timeSlot: request.body.timeSlot,
      visitType: request.body.visitType,
      fee,
      status: 'booked'
    });

    await appointment.populate('doctorId', 'name specialization');

    // Emit first, but do not await the reminder listener. The HTTP response is sent immediately.
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: appointment.doctorId.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot
    });

    response.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyAppointments(request, response, next) {
  try {
    const appointments = await Appointment.find({ patientId: request.user._id })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1, createdAt: -1 });

    response.status(200).json({ success: true, data: appointments });
  } catch (error) {
    next(error);
  }
}

export async function cancelAppointment(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      return response.status(400).json({ success: false, message: 'A valid appointment ID is required.' });
    }

    const appointment = await Appointment.findById(request.params.id).populate('doctorId', 'name specialization');
    if (!appointment) {
      return response.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.patientId.toString() !== request.user._id.toString()) {
      return response.status(403).json({ success: false, message: 'You can only cancel your own appointments.' });
    }

    if (appointment.status !== 'booked') {
      return response.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    response.status(200).json({ success: true, message: 'Appointment cancelled.', data: appointment });
  } catch (error) {
    next(error);
  }
}

export async function updateAppointmentStatus(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      return response.status(400).json({ success: false, message: 'A valid appointment ID is required.' });
    }

    const appointment = await Appointment.findById(request.params.id).populate('doctorId', 'name specialization');
    if (!appointment) {
      return response.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    const allowedNextStatus = {
      booked: 'checked-in',
      'checked-in': 'in-consultation',
      'in-consultation': 'completed'
    };

    const nextStatus = allowedNextStatus[appointment.status];
    const requestedStatus = request.body.status;

    if (!nextStatus || requestedStatus !== nextStatus) {
      return response.status(400).json({
        success: false,
        message: `Invalid status transition. Expected ${nextStatus || 'no further transition'}.`
      });
    }

    appointment.status = requestedStatus;
    await appointment.save();
    response.status(200).json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
}
