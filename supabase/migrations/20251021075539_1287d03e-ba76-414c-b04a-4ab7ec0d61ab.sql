-- Fix RLS policies to allow public access for PIN-based system
-- This system doesn't use traditional authentication, it uses PIN verification

-- Works table - allow public access for PIN-based operations
DROP POLICY IF EXISTS "Authenticated users can read works" ON works;
DROP POLICY IF EXISTS "Authenticated users can insert works" ON works;
DROP POLICY IF EXISTS "Authenticated users can update works" ON works;
DROP POLICY IF EXISTS "Authenticated users can delete works" ON works;

CREATE POLICY "Allow public read access to works"
  ON works FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to works"
  ON works FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access to works"
  ON works FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to works"
  ON works FOR DELETE
  USING (true);

-- Employees table - allow public access for PIN-based operations
DROP POLICY IF EXISTS "Authenticated users can read employees" ON employees;
DROP POLICY IF EXISTS "Authenticated users can insert employees" ON employees;
DROP POLICY IF EXISTS "Authenticated users can update employees" ON employees;
DROP POLICY IF EXISTS "Authenticated users can delete employees" ON employees;

CREATE POLICY "Allow public read access to employees"
  ON employees FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to employees"
  ON employees FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access to employees"
  ON employees FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to employees"
  ON employees FOR DELETE
  USING (true);

-- Admin config table - allow public access (PIN verification happens in functions)
DROP POLICY IF EXISTS "Authenticated users can read admin_config" ON admin_config;
DROP POLICY IF EXISTS "Admins can update admin_config" ON admin_config;

CREATE POLICY "Allow public read access to admin_config"
  ON admin_config FOR SELECT
  USING (true);

CREATE POLICY "Allow public update access to admin_config"
  ON admin_config FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Active sessions table - allow public access for PIN-based operations
DROP POLICY IF EXISTS "Authenticated users can read active_sessions" ON active_sessions;
DROP POLICY IF EXISTS "Authenticated users can insert active_sessions" ON active_sessions;
DROP POLICY IF EXISTS "Authenticated users can update active_sessions" ON active_sessions;
DROP POLICY IF EXISTS "Authenticated users can delete active_sessions" ON active_sessions;

CREATE POLICY "Allow public read access to active_sessions"
  ON active_sessions FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to active_sessions"
  ON active_sessions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access to active_sessions"
  ON active_sessions FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to active_sessions"
  ON active_sessions FOR DELETE
  USING (true);

-- Completed sessions table - allow public access for PIN-based operations
DROP POLICY IF EXISTS "Authenticated users can read completed_sessions" ON completed_sessions;
DROP POLICY IF EXISTS "Authenticated users can insert completed_sessions" ON completed_sessions;

CREATE POLICY "Allow public read access to completed_sessions"
  ON completed_sessions FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to completed_sessions"
  ON completed_sessions FOR INSERT
  WITH CHECK (true);