# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Tech Stack

- **Frontend**: React 19 + Vite + TailwindCSS v4 + React Router
- **Backend**: Node.js + Express + MySQL2
- **Auth**: JWT-based authentication with bcrypt password hashing

## Commands

### Frontend
```bash
cd frontend
npm run dev        # Start dev server (port 5173, proxies /api to localhost:5000)
npm run build      # Production build
npm run lint       # ESLint
```

### Backend
```bash
cd backend
npm run dev        # Start with nodemon (auto-reload)
npm run start      # Production start
```

## Architecture

### Backend (`backend/`)
- `server.js` - Express entry point, initializes database and registers routes
- `db.js` - MySQL connection pool + database initialization (creates tables + seed data)
- `middleware/auth.js` - JWT verification (`verifyToken`) and role-based access (`requireRole`)
- `utils/timeSlots.js` - Generates 30-min appointment slots (9:00-16:00)
- `routes/`:
  - `auth.js` - Login/register (POST `/api/auth/login`, `/api/auth/register`)
  - `doctors.js` - Doctor listing, details, availability lookup
  - `bookings.js` - Create/list/cancel appointments (role-gated)
  - `admin.js` - Full CRUD for doctors, bookings, patients (admin-only)

### Frontend (`frontend/src/`)
- `App.jsx` - React Router setup with role-based routes via `PrivateRoute`
- `context/AuthContext.jsx` - Auth state + login/register/logout + axios token handling
- `components/`:
  - `PrivateRoute.jsx` - Protects routes by role (`patient`, `doctor`, `admin`)
  - `Navbar.jsx` - Navigation + auth status display
  - `BookingForm.jsx`, `SlotSelector.jsx` - Booking flow components
  - `DoctorCard.jsx` - Doctor listing card
- `pages/` - Page components for home, doctors, booking, auth, profile, and admin dashboard

## Database Schema

Tables auto-created on backend start (`db.js`):
- `doctors` - id, name, specialty, description, image_url
- `users` - id, email, password_hash, role (patient/doctor/admin), name, phone, doctor_id (FK)
- `bookings` - id, doctor_id, patient_id, booking_date, booking_time, status (pending/confirmed/cancelled)
- `doctor_availability` - id, doctor_id, available_date, start_time, end_time, is_available

## Environment Variables

Backend requires `.env`:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=<password>
DB_NAME=medical_booking
PORT=5000
JWT_SECRET=<secret>
```

## Default Test Accounts

Created during DB initialization:
- **Admin**: `admin@hospital.com` / `admin123`
- **Doctor**: `<doctorname>@doctor.com` / `doctor123` (e.g., `สมชายใจดี@doctor.com`)
- **Patient**: `patient@example.com` / `patient123`

## API Proxy

Frontend Vite config proxies `/api/*` → `http://localhost:5000` (see `frontend/vite.config.js`)
