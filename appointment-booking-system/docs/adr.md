# Architectural Decision Record: Concurrency Control for Appointment Booking

## Decision
Use **pessimistic locking with `SELECT FOR UPDATE` inside a transaction** to prevent overlapping appointments during concurrent booking requests.

## Context
The core requirement is to ensure that two users cannot book the same time slot for the same doctor simultaneously. This is a classic race condition:
1. Request A checks for overlaps → none found
2. Request B checks for overlaps → none found (before A commits)
3. Both insert → overlap created

We evaluated several approaches to solve this in a PostgreSQL environment.

## Alternatives Considered

### 1. Application-Level Locking (e.g., Redis mutex)
- **Pros**: Simple conceptually, works across services
- **Cons**: Adds external dependency, risk of deadlocks if process crashes, not ACID-compliant
- **Rejected because**: Overkill for a single-database system; violates "keep it simple" principle

### 2. Serializable Isolation Level
- **Pros**: Database guarantees no anomalies
- **Cons**: Performance overhead, requires retry logic on serialization failures, hard to test
- **Rejected because**: Unnecessary complexity for this use case; pessimistic locking is more predictable

### 3. PostgreSQL EXCLUDE Constraint (with TSRANGE)
- **Pros**: Enforced at database level, 100% safe
- **Cons**: Requires schema changes (TSRANGE column), less flexible error handling, harder to exclude CANCELLED appointments
- **Rejected because**: Less transparent for debugging and doesn’t integrate cleanly with existing timestamp columns

### 4. Pessimistic Locking (`SELECT FOR UPDATE`)
- **Pros**: 
  - Uses built-in DB features (no extra tools)
  - Precise control over locked rows
  - Clear, testable logic
  - Works with existing schema
- **Cons**: Holds locks briefly, but acceptable for short transactions

## Chosen Approach: Pessimistic Locking
We lock all appointments for the target doctor at the start of the transaction:
```sql
SELECT id FROM appointments WHERE doctor_id = $1 FOR UPDATE;