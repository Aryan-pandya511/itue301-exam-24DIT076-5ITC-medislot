import appointmentEvents from '../events/appointmentEvents.js';

let listenerRegistered = false;

export function registerReminderListener() {
  if (listenerRegistered) {
    return;
  }

  listenerRegistered = true;

  appointmentEvents.on('appointment-booked', (appointment) => {
    try {
      const startedAt = new Date().toISOString();
      console.log(
        `[REMINDER] start ${startedAt} | ${appointment.appointmentNo} | ${appointment.doctorName} | ${appointment.date} | ${appointment.timeSlot}`
      );

      setTimeout(() => {
        const completedAt = new Date().toISOString();
        console.log(`[REMINDER] done ${completedAt} | ${appointment.appointmentNo}`);
      }, 2000);
    } catch (error) {
      console.error('[REMINDER] failed:', error.message);
    }
  });

  console.log('[REMINDER] listener registered');
}
