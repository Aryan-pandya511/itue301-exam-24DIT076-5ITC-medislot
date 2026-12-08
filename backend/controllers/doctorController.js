import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';
import doctorCache from '../utils/cache.js';

const DOCTOR_CACHE_KEY = 'doctors:all';

export async function getDoctors(request, response, next) {
  try {
    const cachedDoctors = doctorCache.get(DOCTOR_CACHE_KEY);
    if (cachedDoctors) {
      response.set('X-Cache', 'HIT');
      return response.status(200).json({ success: true, data: cachedDoctors });
    }

    const doctors = await Doctor.find().sort({ name: 1 });
    doctorCache.set(DOCTOR_CACHE_KEY, doctors);
    response.set('X-Cache', 'MISS');
    response.status(200).json({ success: true, data: doctors });
  } catch (error) {
    next(error);
  }
}

export async function updateDoctor(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      return response.status(400).json({ success: false, message: 'A valid doctor ID is required.' });
    }

    if (typeof request.body.isAvailable !== 'boolean') {
      return response.status(400).json({ success: false, message: 'isAvailable must be a boolean.' });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      request.params.id,
      { isAvailable: request.body.isAvailable },
      { new: true, runValidators: true }
    );

    if (!doctor) {
      return response.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    doctorCache.del(DOCTOR_CACHE_KEY);
    response.status(200).json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
}
