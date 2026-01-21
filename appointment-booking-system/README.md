# Appointment Booking System

A clinic appointment booking system built with Node.js, PostgreSQL, and React.  
This project fulfills the requirements of Clinikit's Software Engineer Intern technical assessment (Exam 5).

## 📁 Project Structure
appointment-booking-system/
├── backend/ # Express.js API server
├── frontend/ # React/Next.js UI (TBD)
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

### Seeds
Load test:
```bash
psql -U clinikit -d appointments -f seeds/seed.sql

#Indexes
idx_appointments_doctor_time: Optimizes overlap detection and availability queries
idx_appointments_status: Speeds up filtering by BOOKED/CANCELLED
idx_appointments_doctor_date: Enables fast daily appointment listing


## ⚙️ Backend Setup

### Environment
Copy the example config:
cd backend
cp .env.example .env

###Install & Run:
```bash
cd backend
npm install
npm start

###Health Check
Verify the service is running and connected to the database:
```bash
cd backend
npm install
npm start

Expected response:
{
  "status": "OK",
  "timestamp": "2026-01-22T10:00:00.000Z",
  "database": "Connected"
}

## 🐳 Docker Deployment
From the appointment-booking-system/ directory:
```bash
docker compose up --build

Services:
Frontend: http://localhost:3000
Backend: http://localhost:3001
Database: PostgreSQL on localhost:5432