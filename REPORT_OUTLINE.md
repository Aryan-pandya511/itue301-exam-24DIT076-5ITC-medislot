# MediSlot Report Outline

Report file name: `[RollNo]_SetB_Report.pdf`

Replace all placeholders only with screenshots captured from your own run.
Do not use screenshots from another environment or fabricated measurements.

## 1. Title Page

- Project name: MediSlot
- Student name
- Roll number
- Set: B
- Semester and course

## 2. Project Introduction

Describe the clinic appointment booking system and its patient and doctor workflows.

## 3. System Architecture

Include React, Express, MongoDB, JWT, NodeCache and EventEmitter components.

## 4. Database Design

Include User, Doctor and Appointment schemas and the two compound indexes.

## 5. API and Authentication

Include the endpoint table, JWT flow and patient-only registration rule.

## 6. Required Screenshot 1

**MyAppointmentsPage**

- Open My Appointments while signed in.
- Use a real appointment returned by the API.
- Capture status badges and both Status and Visit type filters.
- The screen must show modern appointment cards.

## 7. Required Screenshot 2

**Successful appointment booking**

- Send a valid POST `/api/v1/appointments` request in Thunder Client or Postman.
- Capture the 201 response and returned appointment number.

## 8. Required Screenshot 3

**Double booking**

- Send the same doctor, date and time again.
- Capture the 409 response and slot-occupied message.

## 9. Required Screenshot 4

**Vite build output**

- Run `npm run build` in the frontend.
- Capture the terminal showing `index-*.js` and a separate `DoctorPanel-*.js` chunk.

## 10. Required Screenshot 5

**Lazy loading under Slow 3G**

- Open Chrome DevTools.
- Select Network.
- Enable Slow 3G.
- Open `/` and ensure the DoctorPanel chunk is not requested.
- Open `/doctor` and capture the DoctorPanel chunk request.

## 11. Required Screenshot 6

**Doctor cache headers**

- Send the first GET `/api/v1/doctors` and capture `X-Cache: MISS`.
- Send another and capture `X-Cache: HIT`.

## 12. Required Screenshot 7

**Request and reminder logs**

- Create an appointment while the backend terminal is visible.
- Capture the POST request logger line before `[REMINDER] done`.
- Show `[REMINDER] start` and `[REMINDER] done` timestamps.

## 13. Required Screenshot 8

**MongoDB appointment document**

- Open MongoDB Compass.
- Open the `medislot` database and `appointments` collection.
- Capture a saved appointment document with its appointment number, references, date, time slot and fee.

## 14. Performance and Cache Results

Paste actual Vite bundle sizes and measured cache response times.
Leave any field blank rather than inventing a measurement.

## 15. Testing Summary

List every endpoint and the captured success or error status codes.

## 16. Viva Explanation

- Explain controlled React forms.
- Explain JWT and protected routes.
- Explain compound indexes and slot clash logic.
- Explain NodeCache and invalidation.
- Explain EventEmitter sequencing.
- Explain the race-condition limitation and production alternatives.
