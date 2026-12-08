import 'dotenv/config';
import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';

async function seedDoctors() {
  await mongoose.connect(process.env.MONGO_URI);

  const doctors = [
    { name: 'Dr. Aditi Sharma', specialization: 'General Physician', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Arjun Mehta', specialization: 'Cardiologist', consultationFee: 1000, isAvailable: true },
    { name: 'Dr. Kavya Iyer', specialization: 'Dermatologist', consultationFee: 700, isAvailable: false }
  ];

  for (const doctor of doctors) {
    await Doctor.findOneAndUpdate(
      { name: doctor.name, specialization: doctor.specialization },
      doctor,
      { upsert: true, new: true, runValidators: true }
    );
  }

  console.log('[SEED] Inserted or updated 3 doctors');
  await mongoose.disconnect();
}

seedDoctors().catch(async (error) => {
  console.error('[SEED] Failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
