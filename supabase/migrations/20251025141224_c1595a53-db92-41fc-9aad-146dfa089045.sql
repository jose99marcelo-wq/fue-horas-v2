-- Add unique constraint on employee_id for active_sessions
-- This ensures each employee can only have one active session at a time
ALTER TABLE active_sessions 
ADD CONSTRAINT active_sessions_employee_id_key UNIQUE (employee_id);