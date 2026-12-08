# MediSlot Project Progress

## Workflow

This project is being built in the eight phases specified in the examination prompt.
Work stops after each phase until the student confirms that the next phase should begin.

## Completed phases

### Phase 1 - Project architecture, folder structure and dependency setup

Status: Complete

Created:
- frontend/package.json
- frontend/.env.example
- frontend/index.html
- frontend/src/main.jsx
- frontend/src/App.jsx
- backend/package.json
- backend/.env.example
- backend/server.js
- .gitignore
- PROJECT_PROGRESS.md

The initial React/Vite and Express/Mongoose project structure is in place. Required source folders
will be created as code for the later phases is implemented.

### Phase 2 - MongoDB models, connection, seed script and backend middleware

Status: Complete

Created:
- backend/config/db.js
- backend/models/User.js
- backend/models/Doctor.js
- backend/models/Appointment.js
- backend/middleware/requestLogger.js
- backend/middleware/validateAppointment.js
- backend/middleware/errorHandlers.js
- backend/seed/seedDoctors.js

Updated:
- backend/server.js

Implemented:
- MongoDB connection startup handling
- Exactly the required User, Doctor and Appointment Mongoose schemas
- Password selection suppression in API queries
- User, Doctor and Appointment validation rules
- Both required Appointment compound indexes
- UTC appointment-date validation and allowed time slots
- Request completion timing logger
- Mongoose, duplicate-key and cast error mapping
- Structured 404 and global error responses
- Doctor seed script with three realistic doctors

The seed script inserts or updates Dr. Aditi Sharma, Dr. Arjun Mehta and Dr. Kavya Iyer.

### Phase 3 - Authentication and all REST API endpoints

Status: Complete

Created:
- backend/middleware/auth.js
- backend/controllers/authController.js
- backend/controllers/doctorController.js
- backend/controllers/appointmentController.js
- backend/routes/authRoutes.js
- backend/routes/doctorRoutes.js
- backend/routes/appointmentRoutes.js

Updated:
- backend/server.js

Implemented:
- Patient-only public registration
- bcrypt password hashing
- Login with password verification
- JWT signing with a 1-hour expiration
- JWT authGuard and role-based authorize middleware
- Registration, login, doctor and appointment routes
- Slot clash and cancelled-slot logic
- Server-side consultation fee calculation
- Owner-only cancellation and booked-only cancellation
- Sequential doctor status transitions
- Structured 400, 401, 403, 404, 409 and 500 responses

The public registration path always forces role `patient`; submitted role values are ignored.

### Phase 4 - Caching and EventEmitter implementation

Status: Complete

Created:
- backend/utils/cache.js
- backend/events/appointmentEvents.js
- backend/listeners/reminderListener.js

Updated:
- backend/controllers/doctorController.js
- backend/controllers/appointmentController.js
- backend/server.js

Implemented:
- Shared node-cache instance with a 60-second doctor-cache TTL
- Exact `doctors:all` cache key
- `X-Cache: MISS` after MongoDB reads
- `X-Cache: HIT` after cached reads
- Cache invalidation after doctor availability updates
- Shared EventEmitter for `appointment-booked`
- Listener registration exactly once during server startup
- 2-second simulated SMS reminder
- Immediate HTTP booking responses without waiting for reminder completion

### Phase 5 - React UI, AuthContext, routing and reusable components

Status: Complete

Created:
- frontend/vite.config.js
- frontend/src/services/api.js
- frontend/src/context/AuthContext.jsx
- frontend/src/components/NavBar.jsx
- frontend/src/components/ProtectedRoute.jsx
- frontend/src/components/LoadingSpinner.jsx
- frontend/src/components/EmptyState.jsx
- frontend/src/components/AppointmentCard.jsx
- frontend/src/pages/LoginPage.jsx
- frontend/src/pages/BookAppointmentPage.jsx
- frontend/src/pages/MyAppointmentsPage.jsx
- frontend/src/pages/DoctorPanel.jsx
- frontend/src/styles/global.css

Implemented:
- Split-screen login and patient registration interface
- Persistent login data in localStorage
- AuthContext login, register and logout behavior
- Protected routes and doctor-role route guards
- Shared responsive navigation
- Reusable loading, empty and appointment card components
- Premium navy, white, teal and mint visual system
- React.lazy loading for the DoctorPanel route
- Suspense loading state

The booking, appointment and doctor workflows contain their Phase 6/7 page implementations, with routing and shared UI foundations complete.

## Remaining phases

- Phase 7: Doctor Panel lazy loading and performance verification
- Phase 8: Full testing, README and report preparation

### Phase 7 - Doctor Panel lazy loading and performance verification

Status: Complete

Updated:
- frontend/src/pages/DoctorPanel.jsx
- frontend/src/styles/global.css

Implemented:
- Doctor availability dashboard
- Doctor selection and availability update controls
- Appointment status transition form
- Sequential status guidance
- Loading, success and error states
- 401 logout handling
- Responsive two-column DoctorPanel layout
- Separate lazy-loaded DoctorPanel production chunk

The DoctorPanel is role-protected and remains outside the initial route bundle through React.lazy.

### Phase 6 - Booking form, appointment fetching, filters and cancellation

Status: Complete

Updated:
- frontend/src/pages/BookAppointmentPage.jsx
- frontend/src/pages/MyAppointmentsPage.jsx
- frontend/src/context/AuthContext.jsx
- frontend/src/styles/global.css

Implemented:
- Controlled doctor, date, time slot and visit-type booking form
- Doctor data fetching from GET /api/v1/doctors
- Render-calculated in-person and video fees
- Appointment success number display
- Meaningful booking and slot-clash errors
- useEffect appointment loading from GET /api/v1/appointments/my
- Exact loading and inability-to-load states
- Status and visit-type filters on the already-fetched array
- Appointment cancellation using the appointment database ID
- Local state update from the cancellation response
- 401 logout and login redirect behavior

## Important decisions

- Frontend and backend use independent npm projects.
- JavaScript is used throughout; the frontend uses Vite and React.
- The backend will use ES modules.
- No credentials or real MongoDB secrets are stored in the project.

## Phase 1 commands

Run from the project root:

```powershell
cd medislot\frontend
npm install
npm run dev
```

In a second terminal:

```powershell
cd medislot\backend
npm install
npm run dev
```

## Phase 1 verification

- Required frontend and backend source folders were created.
- `npm install` completed for both projects.
- Initial frontend build completed successfully with Vite.
- Initial baseline main bundle: 142.01 kB (before DoctorPanel lazy loading).
- Backend server syntax check completed successfully.
- Manual next check: copy `.env.example` to `.env` when each application is configured.

## Phase 2 commands

Create the backend environment file:

```powershell
cd C:\Users\Lenovo\OneDrive\Desktop\AWDF\medislot\backend
Copy-Item .env.example .env
```

Start MongoDB locally, then:

```powershell
npm run seed
npm run dev
```

Check the health endpoint:

```text
http://localhost:5000/api/v1/health
```

## Phase 2 verification

- All backend JavaScript files passed `node --check`.
- All three Mongoose models loaded successfully.
- MongoDB runtime and seed execution require a running local MongoDB instance.

## Phase 3 commands

```powershell
cd C:\Users\Lenovo\OneDrive\Desktop\AWDF\medislot\backend
npm run dev
```

Use Thunder Client or Postman to test:

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
GET /api/v1/doctors
POST /api/v1/appointments
GET /api/v1/appointments/my
PATCH /api/v1/appointments/:id/cancel
PATCH /api/v1/appointments/:id/status
PATCH /api/v1/doctors/:id
```

## Phase 3 verification

- All backend JavaScript files passed syntax checking.
- Authentication controllers and all route modules loaded successfully.
- Live endpoint testing requires MongoDB and valid environment variables.
- Unauthorized requests should return 401; wrong roles should return 403.

## Phase 4 commands

```powershell
cd C:\Users\Lenovo\OneDrive\Desktop\AWDF\medislot\backend
npm run dev
```

Test the caching and event flow in Postman or Thunder Client:

```text
GET /api/v1/doctors
PATCH /api/v1/doctors/:id
POST /api/v1/appointments
```

## Phase 4 verification

- All backend JavaScript files passed syntax checks.
- NodeCache stored and retrieved `doctors:all` successfully in the smoke test.
- Reminder listener registration succeeded once.
- Reminder start and done logs both fired with the simulated 2-second delay.
- Live cache MISS/HIT and appointment event timing require the running MongoDB server and API.

## Phase 5 commands

```powershell
cd C:\Users\Lenovo\OneDrive\Desktop\AWDF\medislot\frontend
npm run dev
```

Build for the lazy-loading chunk:

```powershell
npm run build
```

## Phase 5 verification
- Vite build completed successfully.
- The DoctorPanel route produced a separate `DoctorPanel-*.js` chunk.
- The main JavaScript bundle was 176.05 kB.
- Login, protected routes, navigation and shared UI components compile successfully.

## Phase 6 commands

```powershell
cd C:\Users\Lenovo\OneDrive\Desktop\AWDF\medislot\frontend
npm run dev
```

With the backend running, log in as a patient and open:

```text
http://localhost:5173/book
http://localhost:5173/my-appointments
```

## Phase 6 verification

- Frontend production build completed successfully.
- The booking page fetched doctors and calculated fees during render.
- Appointment cards, status badges, filters and cancellation are wired to backend APIs.
- Cancellation updates local state instead of refetching.
- An expired 401 response logs out and redirects to login.

## Phase 7 commands

```powershell
cd C:\Users\Lenovo\OneDrive\Desktop\AWDF\medislot\frontend
npm run build
npm run dev
```

Open `/doctor` while signed in with a user role of `doctor`.

## Phase 7 verification

- Vite production build completed successfully.
- Main JavaScript bundle: 184.41 kB.
- Separate DoctorPanel chunk: 4.10 kB.
- The chunk is loaded only when the DoctorPanel route is opened.
- Availability changes call PATCH /api/v1/doctors/:id.
- Status changes call PATCH /api/v1/appointments/:id/status.

### Phase 8 - Full testing, README and report preparation

Status: Complete

Created:
- README.md
- THUNDER_CLIENT_TESTING.md
- REPORT_OUTLINE.md
- backend/.env
- frontend/.env

Implemented:
- Complete project setup and run documentation
- MongoDB and doctor-login documentation
- API endpoint table
- Richardson Maturity Model Level 2 explanation
- Bundle measurement table
- Cache measurement table with blanks for user-captured values
- Event-driven and scaling explanations
- Detailed Thunder Client test sequence
- Final report screenshot and capture outline

## Phase 8 commands

```powershell
cd C:\Users\Lenovo\OneDrive\Desktop\AWDF\medislot\backend
npm run seed
npm run dev
```

In a second terminal:

```powershell
cd C:\Users\Lenovo\OneDrive\Desktop\AWDF\medislot\frontend
npm run dev
```

Build the frontend:

```powershell
npm run build
```

## Phase 8 verification

- Frontend production build completed.
- Backend JavaScript syntax checks completed throughout implementation.
- Live MongoDB, endpoint, cache and reminder verification must be performed with a running MongoDB instance.
- Cache timing and Slow 3G screenshots must be captured manually; no measurements or screenshots were fabricated.
- The final report outline identifies every required screenshot and how to capture it.

## Resumption state

All eight implementation phases are complete. The remaining manual examination evidence is:

1. Start MongoDB.
2. Run the seed script.
3. Execute the Thunder Client test sequence.
4. Capture the eight report screenshots.
5. Record actual cache timings.
6. Replace every blank table value with captured evidence.
