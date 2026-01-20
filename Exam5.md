

# Take-Home Intern Exam – Version 5
## Domain: Appointment Booking System (SQL)

### ⏱ Duration
- Maximum time: **72 hours (3 days)**
- Expected effort: **12–18 hours**- **Deadline:** [TO BE FILLED - e.g., "Friday, January 31, 2025 at 5:00 PM"]

### 📧 Submission Instructions
1. **Host your code** on GitHub (public or private repo)
2. **Grant access** to: [GITHUB_USERNAME_TO_BE_FILLED] (if private)
3. **Send the repository link** to: [EMAIL_TO_BE_FILLED]
4. **Include in email subject:** "Intern Exam Submission - [Your Name] - Version 5"
5. **Ensure your repository includes:**
   - Complete source code
   - Working `docker-compose.yml`
   - All documentation files (README, ADR, code review, etc.)
   - SQL migration files or schema scripts
6. **Verify before submitting:** Run `docker compose up` from a fresh clone to confirm everything works
### 🧰 Tech Stack
- Backend: Node.js
- Database: SQL (PostgreSQL recommended, MySQL acceptable)
- Frontend: React or Next.js
- Containerization: Docker & Docker Compose

---
## 📦 Objective
Build an **appointment booking system** for a clinic using a relational database.
The system must prevent double-booking using **transactions** and demonstrate solid **project structure and clean code**.

---
## 📁 Project Requirements

### Repository
Your submission must include:
- A Git repository
- Clean folder structure (see example below)
- Meaningful commit messages
- A detailed `README.md`

**Suggested folder structure:**
```
appointment-booking-system/
├── backend/
│   ├── src/
│   │   ├── routes/           # API route definitions
│   │   ├── controllers/      # Request handlers
│   │   ├── services/         # Business logic
│   │   ├── models/           # Database models/queries
│   │   ├── middleware/       # Auth, validation, error handling
│   │   ├── config/           # DB connection, env config
│   │   └── app.js            # Express setup
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── performance/
│   ├── migrations/        # SQL migration files
│   ├── seeds/             # Data seeding scripts
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/         # API client
│   │   └── utils/
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── adr.md             # Architectural Decision Record
│   └── database-troubleshooting.md
├── code-review/
│   └── review.md
├── troubleshooting-project/  # Bug fix challenge
│   └── fix-notes.md
├── problem-solving.md
├── docker-compose.yml
├── .github/workflows/ci.yml  # OR .gitlab-ci.yml
├── README.md
└── .gitignore
```

### Docker
Provide a `docker-compose.yml` that starts:
- Backend service
- SQL database (Postgres or MySQL)
- Frontend service

The project must run with:
```bash
docker compose up
```

---
## � Technical Expectations

### Code Structure (Layered Architecture)
Implement a clean separation of concerns:

**Routes Layer** (`src/routes/`):
```javascript
// src/routes/appointments.routes.js
router.post('/appointments', appointmentController.book);
router.get('/availability', appointmentController.getAvailability);
```

**Controllers Layer** (`src/controllers/`):
```javascript
// src/controllers/appointment.controller.js
exports.book = async (req, res, next) => {
  try {
    const booking = await appointmentService.bookAppointment(req.body);
    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
};
```

**Services Layer** (`src/services/`):
```javascript
// src/services/appointment.service.js
exports.bookAppointment = async ({ doctorId, patientId, startTime, endTime }) => {
  // Transaction logic
  // Overlap checking
  // Business rules
  return await appointmentModel.create(...);
};
```

**Models/Data Access Layer** (`src/models/`):
```javascript
// src/models/appointment.model.js
exports.findOverlapping = async (client, doctorId, startTime, endTime) => {
  return await client.query(/* SQL */);
};

exports.create = async (client, appointmentData) => {
  return await client.query(/* INSERT SQL */);
};
```

### Validation and Error Handling
- Use validation libraries (zod, joi, express-validator)
- Consistent error response format
- Proper HTTP status codes
- Handle SQL errors gracefully

### Environment Variables
Use `.env` for configuration:
```bash
DATABASE_URL=postgresql://user:password@db:5432/appointments
PORT=3000
WORKING_HOURS_START=09:00
WORKING_HOURS_END=17:00
DEFAULT_SLOT_MINUTES=30
```

### Testing Requirements
At least **two tests**:
1. **Unit test** for overlap/slot logic
2. **Integration test** that verifies overlap prevention under concurrency

### Performance Requirements
- Availability query must respond in **< 200ms** even with 500+ appointments
- Booking must use proper isolation level to prevent race conditions **without deadlocks**
- Explain your indexing strategy and query optimization approach

### API Documentation (Required)
Provide **API documentation** using one of:
- OpenAPI/Swagger specification (preferred)
- Postman collection with examples
- Detailed README API section with request/response examples

Include:
- All endpoints with request/response examples
- Error codes and responses
- Example SQL queries for complex endpoints

---

### Tables

#### doctors
- `id` (PK)
- `name` (required)
- `specialty` (optional)

#### patients
- `id` (PK)
- `name` (required)
- `phone` (optional)
- `email` (optional)

#### appointments
- `id` (PK)
- `doctor_id` (FK -> doctors.id)
- `patient_id` (FK -> patients.id)
- `start_time` (timestamp, required)
- `end_time` (timestamp, required)
- `status` (`BOOKED` | `CANCELLED`)
- `reason` (optional)
- `created_at`

You must provide:
- SQL migration files or schema setup scripts
- Indexes (and explain them)

---
## 🔌 API Requirements

### Doctors
- `POST /doctors` Create doctor
- `GET /doctors` List doctors

### Patients
- `POST /patients` Create patient
- `GET /patients` List patients

### Appointments
- `POST /appointments` Book an appointment
- `POST /appointments/:id/cancel` Cancel (set status to CANCELLED)
- `GET /appointments?doctorId=&date=YYYY-MM-DD` List appointments for a doctor on a day
- `GET /availability?doctorId=&date=YYYY-MM-DD&slotMinutes=30` Return available slots for a day

---
## ✅ Business Rules

### Time Rules
- `start_time` must be before `end_time`
- Appointments are within a single day
- Working hours: **09:00 → 17:00**
- Slot size configurable (default 30 min)

### Overlap Rules
- For the same doctor, **no overlapping appointments** where status is `BOOKED`.
- Cancellation must not delete rows; it must update status.

### Concurrency & Transactions (Key Requirement)
- Booking must be **race-condition safe**
- You must use a **transaction** for booking and explain:
  - Your chosen isolation level (or locking strategy)
  - Why it prevents overlap under concurrent requests

---
## 🎨 Frontend Requirements

Build a simple UI with **at least 3 pages**:

### Page 1: Doctors & Availability
- Select a doctor from a list
- Pick a date (date picker)
- View available time slots for that doctor on that date
- Click a slot to proceed to booking
- Show loading states while fetching data
- Show "No slots available" when appropriate

### Page 2: Book Appointment
- Display selected doctor, date, and time slot
- Select/create a patient
- Enter appointment reason (optional)
- "Confirm Booking" button
- Show validation errors
- Success/error feedback after booking

### Page 3: Appointments List
- View all appointments (filterable by doctor/date)
- Show appointment details (doctor, patient, time, status, reason)
- "Cancel" button for each BOOKED appointment
- Confirmation dialog before cancellation
- Update UI after cancellation

### UI Requirements
- **No hardcoded data** - all data from API
- Proper error handling with user-friendly messages
- Loading states for all async operations
- Empty states ("No appointments found")
- Responsive design (mobile-friendly)
- Clean, modern styling (Tailwind/Material-UI/CSS modules - your choice)

### Frontend-Backend Integration
- Use environment variables for API URL
- Handle API errors gracefully
- Display server validation errors to users

---
## 🔍 Code Review Task

Include in your repository a folder called `code-review/` with a file `review.md` containing:

**Review the following SQL-based appointment booking code:**

```javascript
app.post('/api/appointments', async (req, res) => {
  const { doctorId, patientId, startTime, endTime } = req.body;
  
  const overlap = await pool.query(
    `SELECT * FROM appointments 
     WHERE doctor_id = $1 
     AND status = 'BOOKED'
     AND start_time < $3 
     AND end_time > $2`,
    [doctorId, startTime, endTime]
  );
  
  if (overlap.rows.length > 0) {
    return res.status(400).json({ error: 'Time slot unavailable' });
  }
  
  await pool.query(
    `INSERT INTO appointments (doctor_id, patient_id, start_time, end_time, status)
     VALUES ($1, $2, $3, $4, 'BOOKED')`,
    [doctorId, patientId, startTime, endTime]
  );
  
  res.json({ success: true });
});
```

**Your task:**
1. Identify **at least 5 critical issues** (race conditions, SQL injection, validation, transactions, indexes)
2. Categorize each issue by severity (Critical / High / Medium / Low)
3. Provide a corrected version using transactions with proper isolation level

---
## 🛠 Troubleshooting Task

In this exam folder, you will find a small Node.js project at `troubleshooting-project/` with an intentional bug.

**Setup:**
```bash
cd troubleshooting-project
npm install
npm test
```

**Your task:**
1. Run the tests and identify the failing behavior
2. Debug and fix the bug in the code
3. Verify tests pass after your fix
4. Document your findings in `troubleshooting-project/fix-notes.md`:
   - What was the bug?
   - What was the root cause?
   - How did you fix it?
   - What did you learn?

**Expected output:** All tests should pass, and `fix-notes.md` should explain the issue clearly.

---
## 🗄️ Database Troubleshooting Challenge

Create a file `docs/database-troubleshooting.md` documenting:

**Scenario:** Your PostgreSQL database is experiencing frequent deadlocks during peak booking hours.

1. **Initial Investigation:** How would you diagnose deadlock issues in PostgreSQL?
2. **Common Causes:** List 5 potential causes for deadlocks in appointment booking
3. **Resolution Steps:** How would you resolve each cause?
4. **Prevention:** What strategies prevent deadlocks while maintaining data consistency?

---
## 🌱 Data Seeding (Required)

Provide database seeding:
- Location: `scripts/seed.sql` OR `scripts/seed.js` (depending on your approach)
- Must create realistic test data:
  - At least 3 doctors (with different specialties)
  - At least 5 patients
  - 20-30 appointments spread across multiple days
  - Mix of BOOKED and CANCELLED appointments
- Should be idempotent (safe to run multiple times)
- Document how to run in README

**Example seed data quality:**
- Appointments at various times (morning, afternoon)
- Some doctors fully booked, others with availability
- Include past and future appointments
- Test edge cases (back-to-back appointments, etc.)

---
## 🧩 Problem-Solving Task

Include `problem-solving.md` answering:

1. What is your overlap prevention approach in SQL (constraints, locks, queries)?
2. What isolation level did you use and why?
3. What are common pitfalls when handling timestamps/time zones in SQL systems?
4. **Security:** How do you prevent SQL injection? What other authentication/authorization concerns exist?
5. **Trade-offs:** Would you use optimistic locking (version columns) or pessimistic locking (SELECT FOR UPDATE)? Explain when each is better.
6. **Learning Task:** Research PostgreSQL's **EXCLUDE constraints** and explain how you could use them to prevent overlapping appointments (provide SQL DDL example)

---
## 🧠 README Questions (Required)

In `README.md`, include:
- Setup instructions
- How to run migrations
- Key SQL queries/strategy for overlap prevention
- Indexes you created (and why)
- Known limitations / future improvements

---
## 📋 Architectural Decision Record (Required)

Include a file `docs/adr.md` documenting **ONE** key architectural decision you made.

Use this format:
- **Decision:** What did you decide?
- **Context:** What problem were you solving?
- **Alternatives Considered:** What other options did you evaluate?
- **Consequences:** What are the trade-offs of your choice?

Example decisions: ORM vs raw SQL, isolation level choice, constraint-based vs application-based overlap prevention, etc.

---
## 🔀 Git Workflow Question (README)

Answer in your `README.md`:

- How did you structure your commits (especially for migrations vs code)?
- If you needed to add a new column to appointments table while fixing a booking bug, how would you coordinate the migration and code changes?

---
## 🚀 DevOps & Operations (Required)

Implement the following operational requirements:

### Health Checks
- Add `/health` endpoint that checks:
  - API is responsive
  - Database connection is alive
  - Run a simple query to verify DB health
  - Returns appropriate HTTP status codes

### Logging Strategy
- Implement structured logging (use winston, pino, or similar)
- Log levels: ERROR, WARN, INFO, DEBUG
- Include:
  - Request IDs for tracing
  - Timestamps
  - SQL query execution time (for slow query detection)
  - User/entity context
- Document logging approach in README

### CI/CD Pipeline (Basic)
- Create `.github/workflows/ci.yml` OR `.gitlab-ci.yml`
- Pipeline should:
  - Run tests
  - Run linter
  - Run migrations in test database
  - Build Docker image
- Document in README

### Migration Strategy
- Document rollback procedure
- Version control for migrations
- Explain deployment order (migrations before code? after?)

---
## 📊 Performance Testing (Required)

Create performance tests:
- Location: `tests/performance/` or `tests/load/`
- Test concurrent booking attempts (race condition testing)
- Document:
  - How to run tests
  - Expected vs actual results
  - Proof of no overlaps under concurrent load
- Tools you can use: Artillery, k6, autocannon, or custom script

**Minimum test scenarios:**
1. **Concurrency test:** 20 simultaneous booking attempts for same slot
   - Only 1 should succeed
   - Verify no overlaps created
2. **Load test:** 100 bookings across different slots
   - Measure response times
   - Check for deadlocks
3. **Query performance:** Availability query with large dataset
   - Should meet < 200ms requirement

---
## 🔭 Observability (Required)

Implement database observability:

### Error Tracking
- Centralized error handling middleware
- Database-specific error handling:
  - Deadlock detection and retry
  - Connection pool exhaustion
  - Constraint violations
- Error responses include:
  - Error code/type
  - User-friendly message
  - Request ID for tracing

### Metrics (Document in README)
Explain what metrics you would track in production:
- **Application metrics:** requests/sec, errors, latency, deadlocks/hour
- **Business metrics:** bookings/hour, cancellation rate, utilization per doctor
- **Database metrics:** connection pool usage, slow queries, transaction duration, deadlock frequency

### Query Monitoring
- Log slow queries (> 100ms)
- Track query execution time
- Document in README how you'd use EXPLAIN ANALYZE

---
## 🌟 Advanced Features (Choose ONE - Optional Bonus)

Implement **ONE** of the following advanced features for bonus points:

### Option A: Database Constraints for Overlap Prevention
- Use PostgreSQL EXCLUDE constraint
- Prevent overlaps at database level
- Document trade-offs vs application-level checks

### Option B: Read Replicas Strategy
- Document how you'd use read replicas
- Which queries go to replica vs primary?
- Handle replication lag

### Option C: Appointment History with Triggers
- Create audit table for appointments
- Use database triggers to track changes
- Query appointment history

### Option D: Materialized Views for Analytics
- Create materialized view for doctor utilization
- Refresh strategy
- Query performance comparison

**Note:** This is optional but demonstrates advanced SQL knowledge.

---
## 📦 Final Deliverables Checklist

Before submitting, ensure you have completed all of the following:

### ✅ Core Appointment System Implementation
- [ ] Doctors CRUD endpoints implemented
- [ ] Patients CRUD endpoints implemented
- [ ] Appointments booking endpoint with transaction
- [ ] Appointments cancellation endpoint (status update)
- [ ] Appointments listing with filters (doctorId, date)
- [ ] Availability calculation endpoint (GET /availability)
- [ ] All business rules enforced:
  - [ ] start_time < end_time validation
  - [ ] Working hours (09:00-17:00) validation
  - [ ] No overlapping BOOKED appointments
  - [ ] Status update (not deletion) for cancellation

### ✅ Data & Database
- [ ] PostgreSQL (or MySQL) configured in docker-compose.yml
- [ ] SQL migration files or schema scripts in `/migrations`
- [ ] Database indexes created and documented
- [ ] Foreign key constraints properly set
- [ ] Data seeding script (seeds.sql or seeds.js)
  - [ ] At least 3 doctors
  - [ ] At least 5 patients
  - [ ] At least 20 appointments (mix of BOOKED/CANCELLED)

### ✅ Transaction & Concurrency
- [ ] Booking uses SQL transaction
- [ ] Appropriate isolation level chosen and documented
- [ ] Race condition prevented (concurrent bookings don't create overlap)
- [ ] Transaction rollback on errors
- [ ] Deadlock prevention strategy documented

### ✅ DevOps & Infrastructure
- [ ] Docker Compose file with backend, database, frontend
- [ ] System works with `docker compose up`
- [ ] Health check endpoint (`/health`)
- [ ] Structured logging (winston/pino) implemented
- [ ] CI/CD pipeline (`.github/workflows/ci.yml` OR `.gitlab-ci.yml`)
  - [ ] Runs tests
  - [ ] Runs linter
  - [ ] Runs migrations (optional)

### ✅ API & Documentation
- [ ] API documentation (OpenAPI/Swagger preferred OR Postman)
- [ ] All endpoints documented with examples
- [ ] Error responses documented
- [ ] SQL query examples for complex endpoints

### ✅ Testing
- [ ] At least 1 unit test (overlap/slot logic)
- [ ] At least 1 integration test (concurrency/race condition)
- [ ] Performance tests in `tests/performance/`
  - [ ] Availability query < 200ms with 500+ appointments
  - [ ] Concurrent booking stress test
- [ ] All tests passing

### ✅ Code Review & Debugging
- [ ] Code review completed in `code-review/review.md`
  - [ ] 5+ critical issues identified
  - [ ] Issues categorized by severity
  - [ ] Corrected version with proper transaction
- [ ] Debugging challenge completed
  - [ ] Bug fixed in troubleshooting-project/
  - [ ] Fix documented in fix-notes.md

### ✅ Documentation Files
- [ ] `README.md` with:
  - [ ] Setup instructions
  - [ ] Architecture explanation
  - [ ] SQL transaction strategy explained
  - [ ] Isolation level justification
  - [ ] Indexing strategy documented
  - [ ] Known limitations
  - [ ] Git workflow question answered
- [ ] `problem-solving.md` with all 6 questions answered
- [ ] `docs/adr.md` with one architectural decision documented
- [ ] `docs/database-troubleshooting.md` with deadlock analysis

### ✅ Observability
- [ ] Correlation IDs implemented
- [ ] Error tracking with proper SQL error handling
- [ ] Metrics strategy documented in README
- [ ] Query performance monitoring explained

### ✅ Frontend (Minimum 3 Pages)
- [ ] Doctors & Availability page (doctor select + date + slots)
- [ ] Book Appointment page (patient select + confirm)
- [ ] Appointments List page (view all + cancel action)
- [ ] Loading states for all async operations
- [ ] Error handling and user-friendly messages
- [ ] Empty states ("No appointments found")
- [ ] Responsive design

### ✅ Optional Advanced Feature (Bonus)
- [ ] EXCLUDE constraint OR Read replicas strategy OR Audit triggers OR Materialized views
- [ ] Advanced feature fully documented

### ✅ Git & Code Quality
- [ ] Clean commit history
- [ ] Meaningful commit messages
- [ ] `.gitignore` includes node_modules, .env, etc.
- [ ] No hardcoded credentials or database URLs
- [ ] SQL injection prevention (parameterized queries)

---
## ❓ Frequently Asked Questions

### General Questions

**Q: PostgreSQL or MySQL?**  
A: PostgreSQL is recommended for better transaction support and advanced features, but MySQL is acceptable if you're more familiar with it.

**Q: Where should I put SQL migration files?**  
A: Create a `/migrations` folder in your backend directory. Name files with timestamps (e.g., `001_create_tables.sql`, `002_add_indexes.sql`).

**Q: How do I run migrations automatically on startup?**  
A: You can use migration libraries (node-pg-migrate, db-migrate) or run SQL files in your app initialization. Document your approach in README.

**Q: Can I use an ORM like Prisma or Sequelize?**  
A: Yes, but you must still demonstrate understanding of SQL transactions, isolation levels, and raw SQL for complex queries. Include raw SQL examples in your documentation.

### Technical Questions

**Q: What SQL isolation level should I use for booking?**  
A: `SERIALIZABLE` prevents all race conditions but may have performance impact. `REPEATABLE READ` is often sufficient with proper locking (SELECT FOR UPDATE). Document your choice and trade-offs.

**Q: How do I test concurrent bookings?**  
A: Create an integration test that fires multiple booking requests simultaneously for the same time slot. Only one should succeed; others should return an error.

**Q: What indexes should I create?**  
A: At minimum:
- `doctor_id` on appointments (for filtering by doctor)
- `(doctor_id, start_time, end_time)` composite index (for overlap checks)
- `status` on appointments (for filtering BOOKED vs CANCELLED)
- `patient_id` on appointments (for patient history)

**Q: How do I calculate available slots efficiently?**  
A: Query booked appointments for the doctor on that date, then generate all possible 30-min slots (09:00-17:00) and subtract booked ones. Cache results if needed.

**Q: Should I validate working hours in the database or application?**  
A: Both. Application-level validation gives better error messages; database constraints (CHECK constraint) prevent invalid data even if application fails.

### Docker & DevOps Questions

**Q: How do I ensure the database is ready before the backend starts?**  
A: Use `depends_on` in docker-compose.yml with health checks, or implement connection retry logic in your backend startup code.

**Q: Should I commit .env files?**  
A: NO. Commit `.env.example` with placeholder values, but never commit actual `.env` with real credentials. Add `.env` to `.gitignore`.

**Q: Do I need to implement actual migrations in CI/CD?**  
A: Just show the pipeline configuration. It's acceptable to have a migration step that's commented out or noted as "would run migrations in production".

### Frontend Questions

**Q: Do I need a fancy UI?**  
A: No, functionality over aesthetics. A clean, working interface with proper state management is sufficient. Tailwind CSS or Material-UI can speed up development.

**Q: How do I handle timezones?**  
A: For simplicity, you may assume all times are in a single timezone (UTC or local). Document this assumption in README.

**Q: Should the frontend be in the same Docker Compose?**  
A: Yes, include it for a complete demo. Frontend should be accessible via browser after `docker compose up`.

### Submission Questions

**Q: How detailed should my ADR be?**  
A: One page is sufficient. Focus on one key decision (e.g., "Why we chose SERIALIZABLE isolation level" or "Why we use SELECT FOR UPDATE").

**Q: What if I can't finish everything?**  
A: Prioritize core functionality (booking with transactions, frontend, docker compose) first. Document incomplete items in README under "Known Limitations".

**Q: Can I ask questions during the exam?**  
A: Yes, email [EMAIL_TO_BE_FILLED] for clarifications. Reasonable assumptions are also acceptable if documented in README.

**Q: How do I handle the code review task?**  
A: The provided code has intentional issues. Identify at least 5 (race conditions, no transaction, no validation, SQL injection risk, missing indexes). Then provide a corrected version using proper transactions.

---
## ✅ Evaluation Criteria

| Area | Weight |
|----|----|  
| Project structure & architecture | 15% |
| Code quality & readability | 15% |
| Problem solving & code review | 15% |
| Data modeling & SQL expertise | 12% |
| DevOps & operations (health, logging, CI/CD) | 10% |
| API documentation | 8% |
| Performance & testing | 8% |
| Error handling & validation | 7% |
| Documentation & ADR | 5% |
| Commit quality & Git usage | 3% |
| Observability & monitoring | 2% |
| **Bonus: Advanced feature** | **+5%** |

---
## 🚫 Hard Requirements (Auto-Fail)
- No README
- No Docker Compose
- No migrations/schema scripts
- Single-file backend
- Overlap prevention missing or incorrect
- No code review task completed
- No ADR document
- No API documentation
- No health check endpoint
- No data seeding script
- No CI/CD pipeline configuration
- No transaction usage for booking

---
## 🎯 Notes
- You may use any SQL library/ORM (knex, prisma, sequelize, raw SQL, etc.)
- You may make reasonable assumptions, but document them
- Focus on clarity, maintainability, and correctness under concurrency

Good luck 🚀
