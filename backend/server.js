import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/db.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFoundHandler, globalErrorHandler } from './middleware/errorHandlers.js';
import authRoutes from './routes/authRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import { registerReminderListener } from './listeners/reminderListener.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.get('/api/v1/health', (request, response) => {
  response.json({ success: true, message: 'MediSlot backend is running' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

connectDatabase()
  .then(() => {
    registerReminderListener();
    app.listen(PORT, () => {
      console.log(`[SERVER] MediSlot listening on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('[SERVER] Startup failed:', error.message);
    process.exit(1);
  });
