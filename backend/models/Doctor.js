import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Doctor name is required'],
      trim: true,
      minlength: [2, 'Doctor name must contain at least 2 characters'],
      maxlength: [100, 'Doctor name cannot exceed 100 characters']
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true
    },
    consultationFee: {
      type: Number,
      required: [true, 'Consultation fee is required'],
      min: [0, 'Consultation fee cannot be negative']
    },
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

export default mongoose.model('Doctor', doctorSchema);
