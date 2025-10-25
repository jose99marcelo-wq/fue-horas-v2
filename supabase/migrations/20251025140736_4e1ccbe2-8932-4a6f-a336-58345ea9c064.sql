-- Add work_code and work_name columns to active_sessions table
ALTER TABLE active_sessions 
ADD COLUMN IF NOT EXISTS work_code text,
ADD COLUMN IF NOT EXISTS work_name text,
ADD COLUMN IF NOT EXISTS employee_name text;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_active_sessions_employee_id ON active_sessions(employee_id);
CREATE INDEX IF NOT EXISTS idx_active_sessions_status ON active_sessions(status);