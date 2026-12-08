# MediSlot - Clinic Appointment Booking System

MediSlot is a full-stack React and Express clinic appointment platform. Patients can register, sign in, select doctors, book in-person or video appointments, view filtered appointments and cancel booked visits. Doctors can control availability and move appointments through sequential status states.

## Features

- Patient-only public registration and JWT login
- Persistent React authentication using localStorage
- Protected patient and doctor routes
- Controlled booking form with server-side fee validation
- Doctor and visit-type filtering
- Appointment cancellation
- Doctor availability management
- Sequential appointment status updates
- Doctor cache using node-cache
- Non-blocking background reminder simulation using EventEmitter
- Responsive healthcare dashboard UI

## Tech Stack

Frontend:

- React 18
- Vite
- React Router DOM
- Context API
- CSS3
- Lucide React
- Fetch API

Backend:

- Node.js
- Express
- MongoDB and Mongoose
- bcryptjs
- jsonwebtoken
- node-cache
- Node.js EventEmitter
- dotenv
- cors

## Folder Structure

```text
medislot/
  frontend/
    src/
      components/
      pages/
      context/
      hooks/
      services/
      styles/
    public/
  backend/
    config/
    controllers/
    middleware/
    models/
    routes/
    events/
    listeners/
    utils/
    seed/
```

## MongoDB Setup

1. Install and start MongoDB locally.
2. Confirm `mongod` is available on port 27017.
3. Optionally use MongoDB Compass to inspect the `medislot` database.

## Environment Variables

Backend [`.env.example`](backend/.env.example):

```text
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_secure_secret
```

Frontend [`.env.example`](frontend/.env.example):

```text
VITE_API_URL=http://localhost:5000/api/v1
```

Create local `.env` files from the examples. Never commit real secrets.

## Frontend Installation and Start

```powershell
cd medislot\frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

Production build:

```powershell
npm run build
```

## Backend Installation and Start

```powershell
cd medislot\backend
npm install
npm run seed
npm run dev
```

The API runs at `http://localhost:5000/api/v1`.

## Seed Instructions

`npm run seed` inserts or updates:

- Dr. Aditi Sharma - General Physician - 500 - available
- Dr. Arjun Mehta - Cardiologist - 1000 - available
- Dr. Kavya Iyer - Dermatologist - 700 - unavailable

## Doctor Login Account

Public registration only creates patients. To create a doctor login directly in MongoDB:

1. Generate a bcrypt hash using bcryptjs, a Node script or an appropriate shell tool.
2. Insert a document into the `users` collection with `role: "doctor"`.
3. The document must include `name`, unique lowercase `email`, bcrypt `password`, `phone` and `role`.
4. Login through `/api/v1/auth/login`.
5. Use the returned JWT to access `/api/v1/appointments/:id/status` and doctor availability updates.

Example shell input:

```powershell
node -e "import('bcryptjs').then(({default:b})=>console.log(b.hashSync('Doctor123',10)))"
```

Do not enter a plaintext password into MongoDB.

## API Endpoints

| Method | Endpoint | Purpose | Authorization |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Register patient | Public |
| POST | `/api/v1/auth/login` | Login | Public |
| GET | `/api/v1/doctors` | List doctors | Public |
| PATCH | `/api/v1/doctors/:id` | Update availability | Doctor or admin |
| POST | `/api/v1/appointments` | Create appointment | Patient or admin |
| GET | `/api/v1/appointments/my` | Get logged-in patient's appointments | Patient or admin |
| PATCH | `/api/v1/appointments/:id/cancel` | Cancel booked appointment | Owner |
| PATCH | `/api/v1/appointments/:id/status` | Update status | Doctor or admin |

## Richardson Maturity Model

**Level 2: resources and HTTP verbs.**

MediSlot uses resource-oriented URLs and appropriate HTTP methods and status codes. It does not implement a discoverable hypermedia control level, so it is not Richardson Maturity Model Level 3.

## Before/After Bundle Sizes

| Build | Main JS bundle size |
|---|---:|
| Before lazy loading | 142.01 kB |
| After lazy loading | 184.41 kB |

The DoctorPanel is a separate 4.10 kB chunk after lazy loading. The two main bundle values measure different builds: the earlier value is the initial project scaffold, while the final value is the complete application build. The lazy route prevents DoctorPanel code from being fetched until `/doctor` is opened. Capture your own build screenshot for the report.

## Cache Performance Evidence

Use Thunder Client/Postman and the Network timing or server timing tools. Do not use invented values.

| Request | Cache | Response time |
|---|---|---|
| MISS 1 | MISS | |
| MISS 2 | MISS | |
| MISS 3 | MISS | |
| HIT 1 | HIT | |
| HIT 2 | HIT | |
| HIT 3 | HIT | |
| Average MISS | - | |
| Average HIT | - | |

Update the cache by invalidating it after a doctor availability PATCH, then repeat MISS measurements.

## Event-Driven Processing

After an appointment is saved, the controller emits `appointment-booked` on a shared in-process EventEmitter. The listener schedules a simulated SMS reminder for two seconds. The listener does not block the HTTP response. The request logger should finish before `[REMINDER] done`.

## Scaling Analysis

Each backend instance owns a separate node-cache, so cache entries and invalidation are inconsistent across three instances. EventEmitter is also process-local and will lose events during restarts or across instances. A find-one-then-save slot check can race under concurrent requests, while MongoDB needs an atomic unique slot reservation or transaction-based locking for reliable enforcement. Redis provides shared cache invalidation, and Redis/BullMQ or another message broker provides durable background jobs. Stateless JWT authentication keeps backend instances interchangeable.

## Slot Uniqueness Limitation

The current find-one-then-save check prevents ordinary double booking but is not an atomic database reservation. Two requests can read no existing appointment and insert the same slot concurrently. Production should enforce slot uniqueness with an atomic database mechanism, such as a unique partial/indexed slot reservation keyed by doctor, UTC date and time slot, or transaction-based locking where the reservation and appointment are committed together.
