# Problem-Solving Responses

## 1. What is your overlap prevention approach in SQL (constraints, locks, queries)?

I use a **dual-layer strategy**:
- **Application-level validation**: Before inserting an appointment, the service runs a `SELECT` query to check for overlapping `BOOKED` appointments for the same doctor.
- **Concurrency control**: This check and insert happen inside a **database transaction** with `SELECT ... FOR UPDATE` on all appointments for the given doctor. This locks the relevant rows, ensuring no concurrent request can interleave between the check and insert.

While PostgreSQL supports `EXCLUDE` constraints (see Q6), I opted for application-level logic because:
- It provides clearer error messages (“Time slot not available” vs constraint violation)
- It allows flexible business rules (e.g., ignore `CANCELLED` appointments)
- It’s easier to test and debug

## 2. What isolation level did you use and why?

I use the default **`READ COMMITTED`** isolation level, combined with **explicit row locking** (`SELECT ... FOR UPDATE`).

Why?
- `READ COMMITTED` prevents dirty reads and is sufficient when paired with explicit locks.
- Higher isolation levels like `SERIALIZABLE` would prevent race conditions automatically but introduce performance overhead and potential serialization failures that require retry logic.
- `SELECT FOR UPDATE` gives precise control: it locks only the relevant doctor’s appointments, minimizing contention while guaranteeing safety.

This approach balances correctness, performance, and simplicity.

## 3. What are common pitfalls when handling timestamps/time zones in SQL systems?

Key pitfalls include:
- **Mixing time zones**: Storing local times without timezone info leads to ambiguity (e.g., “9 AM” could mean different UTC moments).
- **Daylight saving transitions**: Appointments scheduled during DST shifts can jump forward/backward unexpectedly.
- **Client-server mismatch**: Browsers send local time, but servers may interpret it as UTC or local.

My solution:
- Store all timestamps in **UTC** (`TIMESTAMP WITH TIME ZONE`)
- Convert to local time only for display
- Use ISO 8601 strings (`2026-01-22T09:00:00Z`) for API communication
- Assume a single clinic timezone (simplifies logic; documented in README)

## 4. Security: How do you prevent SQL injection? What other authentication/authorization concerns exist?

**SQL Injection Prevention**:
- All database queries use **parameterized statements** via the `pg` library (e.g., `client.query(sql, [params])`).
- Never concatenate user input into SQL strings.

**Other Security Concerns**:
- **No authentication**: In a real system, we’d require user login and validate that patients/doctors belong to the authenticated user.
- **Authorization**: Ensure users can only book/cancel their own appointments (not others’).
- **Input validation**: Sanitize and validate all fields (e.g., date ranges, positive IDs).
- **Rate limiting**: Prevent abuse of booking endpoints.

For this exam, I focused on core logic, but in production, I’d add JWT-based auth and role checks.

## 5. Trade-offs: Would you use optimistic locking (version columns) or pessimistic locking (SELECT FOR UPDATE)? Explain when each is better.

I chose **pessimistic locking** (`SELECT FOR UPDATE`) because:
- **Appointment booking is write-heavy and conflict-prone**: Two users trying to book the same slot should not both succeed.
- **Short-lived transactions**: Booking takes < 100ms, so holding a lock briefly is acceptable.
- **Simplicity**: No need to handle version conflicts or retries.

**Optimistic locking** (with a `version` column) is better when:
- Conflicts are rare (e.g., editing a profile)
- Operations are long-running (e.g., document editing)
- You want to avoid blocking concurrent readers

For high-contention, short-duration writes like booking, pessimistic locking is more predictable.

## 6. Learning Task: Research PostgreSQL's EXCLUDE constraints and explain how you could use them to prevent overlapping appointments (provide SQL DDL example)

PostgreSQL’s `EXCLUDE` constraint uses **operator classes** to enforce that no two rows satisfy a condition (e.g., overlapping time ranges).

Example implementation:

```sql
-- Add a TSRANGE column for time slots
ALTER TABLE appointments 
ADD COLUMN slot TSRANGE;

-- Populate it from start_time/end_time
UPDATE appointments 
SET slot = TSRANGE(start_time, end_time);

-- Create exclusion constraint
ALTER TABLE appointments
ADD CONSTRAINT no_overlapping_appointments
EXCLUDE USING GIST (
  doctor_id WITH =,
  slot WITH &&
)
WHERE (status = 'BOOKED');