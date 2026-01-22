# Appointment Booking System

A clinic appointment booking system built with Node.js, PostgreSQL, and React.  
This project fulfills the requirements of Clinikit's Software Engineer Intern technical assessment (Exam 5).

## Project Structure
appointment-booking-system/
├── backend/ # Express.js API server
├── frontend/ # React UI
├── migrations/ # SQL schema migrations
├── seeds/ # Database seeding scripts
├── docs/ # Documentation (ADR, troubleshooting)
├── code-review/ # Code review task
├── problem-solving.md # Problem-solving responses
├── docker-compose.yml # Container orchestration
└── README.md # This file


## Database Setup

### Migrations
Run SQL migrations in order:
```bash
psql -U clinikit -d appointments -f migrations/001_create_tables.sql
psql -U clinikit -d appointments -f migrations/002_create_indexes.sql


### Seeding
Load test:
```bash
psql -U clinikit -d appointments -f seeds/seed.sql


### Indexes
idx_appointments_doctor_time: Optimizes overlap detection and availability queries
idx_appointments_status: Speeds up filtering by BOOKED/CANCELLED
idx_appointments_doctor_date: Enables fast daily appointment listing


## Backend Setup

### Environment
Copy the example config:
cd backend
cp .env.example .env

Install & Run:
cd backend
npm install
npm start

### Health Check
Verify the service is running and connected to the database:
curl http://localhost:3001/api/health
Expected response:
{
  "status": "OK",
  "timestamp": "2026-01-22T10:00:00.000Z",
  "database": "Connected"
}


## Frontend Setup

```bash
cd frontend
npm install
npm run dev
Visit: http://localhost:5173


## Docker Deployment

From the appointment-booking-system/ directory:
```bash
docker compose up --build

### Services:

Frontend: http://localhost:3000
Backend: http://localhost:3001
Database: PostgreSQL on localhost:5432


## Architecture & Scaling

### Why this project structure?
Layered architecture separates concerns (routes → controllers → services → models)
Easy to test: Each layer can be unit-tested independently
Maintainable: Clear ownership of logic (e.g., transactions live in services)

### How would you scale this system?
Read replicas: Offload availability queries to replica DB
Caching: Cache availability results for 1–2 minutes (low TTL due to bookings)
Queue-based booking: For extreme load, enqueue booking requests and process asynchronously
Database partitioning: Shard by doctor ID for very large clinics

### Git workflow
Commits are atomic and descriptive (e.g., "feat: add transactional booking")
Features and fixes are developed in short-lived branches
If adding a feature while fixing a bug, I’d:
  1 - Create fix/booking-race-condition branch from main
  2- After merge, create feat/bulk-import from updated main
  3- Never mix unrelated changes in one PR

### Known limitations / future improvements
Add authentication & user isolation
Support multiple time zones
Add SMS/email reminders
Implement EXCLUDE constraint for 100% DB-level safety
