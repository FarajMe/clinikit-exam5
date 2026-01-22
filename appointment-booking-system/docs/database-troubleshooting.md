# Database Troubleshooting: Deadlocks

**1. Initial Investigation**  
Check PostgreSQL logs for `deadlock detected` errors. Use `pg_stat_activity` to see blocked queries.

**2. Common Causes**  
- Concurrent bookings for same doctor  
- Missing `FOR UPDATE` locks  
- Long-running transactions  
- Inconsistent lock order  
- High concurrency without rate limiting

**3. Resolution**  
- Always use `SELECT ... FOR UPDATE` on doctor’s appointments  
- Keep transactions short  
- Retry deadlocked transactions (with limit)  
- Add timeouts

**4. Prevention**  
- Monitor `pg_stat_database.deadlocks`  
- Alert on deadlock rate > 0  
- Load test with concurrent requests