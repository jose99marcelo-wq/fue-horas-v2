-- Add work_code column to completed_sessions table
ALTER TABLE completed_sessions 
ADD COLUMN work_code text;

-- Update existing records with work codes from works table
UPDATE completed_sessions cs
SET work_code = w.code
FROM works w
WHERE cs.work_id = w.id;