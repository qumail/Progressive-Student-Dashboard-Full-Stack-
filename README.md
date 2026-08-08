# Progressive Student Dashboard

A full-stack web application that tracks student progress across courses, visualizes learning activity, and supports lesson completion tracking.

## Architecture

```
React + TypeScript (Vite)
        |
        | REST / JSON
        v
Express + TypeScript
        |
        v
MongoDB + Mongoose
```

**Request flow:** Route → Auth middleware → Zod validation → Controller → Service → MongoDB

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, TypeScript, Vite, React Router, Tailwind CSS, Recharts |
| Backend | Node.js, Express, TypeScript, Mongoose, JWT, bcryptjs, Zod |
| Database | MongoDB |

## Prerequisites

- Node.js 18+
- MongoDB running locally (default: `mongodb://127.0.0.1:27017/student-dashboard`)

## Environment Variables

Copy `.env.example` to `server/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/student-dashboard
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
PORT=5000
CLIENT_URL=http://localhost:5173
```

## Installation

```bash
# Install all dependencies
npm install
npm install --prefix server
npm install --prefix client

# Copy environment file
cp .env.example server/.env   # Windows: copy .env.example server\.env
```

## Seed Database

```bash
npm run seed
```

This creates demo users, 4 courses, 36 lessons, enrollments, and ~30 days of activity data. Safe to rerun — it clears and replaces demo data.

## Development

```bash
# Run both server and client
npm run dev

# Or run separately
npm run dev:server   # http://localhost:5000
npm run dev:client   # http://localhost:5173
```

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Student | student@example.com | Password123 |
| Mentor | mentor@example.com | Password123 |

Additional seeded students: `student2@example.com` through `student5@example.com` (same password).

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register (always creates student) |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Current user (protected) |
| GET | `/api/dashboard` | Full dashboard data (student only) |
| GET | `/api/courses` | List enrolled courses with pagination/search/filter |
| GET | `/api/courses/:id` | Course detail with lessons and progress |
| POST | `/api/activities` | Log lesson completion |
| GET | `/api/recommendations` | Recommendation List |

API Documentation Link: https://docs.google.com/document/d/1KIPgGHP1hjT0QHFVD4uJANqXSn0h2cB1UGQrsORHixA/edit?usp=sharing

### Dashboard Response Shape

```json
{
  "success": true,
  "data": {
    "stats": { "completedLessons", "totalLessons", "totalTimeSpent", "overallProgress", "courseCount" },
    "courseProgress": [{ "courseId", "title", "completedLessons", "totalLessons", "progress", "status" }],
    "activityTrend": [{ "date", "timeSpent" }],
    "completionDistribution": { "completed", "inProgress", "notStarted" }
  }
}
```

## Screenshots
Login Screen
![alt text](image.png)

Student Dashboard Screen
![alt text](image-1.png)

Mentor Dashboard Screen
![alt text](image-2.png)

## Design Decisions

- **Single dashboard endpoint** — One `GET /api/dashboard` returns all chart data to minimize frontend round-trips.
- **Event-sourced progress** — Lesson completion is tracked via `activities` collection; progress is derived, not stored on courses.
- **Deduplicated completions** — Unique lesson IDs are counted for progress and time totals to prevent double-counting.
- **Enrollment as access control** — Students only see courses they are enrolled in; all queries are scoped to the authenticated user ID from JWT.
- **Registration locked to student role** — Mentor accounts are seed-only.

## Known Limitations

- JWT stored in localStorage (acceptable for hackathon demo, not production-grade).
- No refresh tokens, email verification, or password reset.
- Mentor dashboard stretch feature not implemented in MVP.
- Course list filtering applies after fetching enrolled courses (sufficient for hackathon scale).

## Stretch Features

Not yet implemented (MVP prioritized):

- Rule-based recommendations (`GET /api/recommendations`)
- CSV export (`GET /api/export/csv`)
- Mentor dashboard (`GET /api/mentor/dashboard`)
- Basic tests
- Additional responsive polish
