-- Reverter políticas RLS para permitir acesso público
-- Manter as tabelas de profiles e roles mas permitir acesso sem autenticação

-- Employees: Permitir acesso público
DROP POLICY IF EXISTS "Authenticated users can view employees" ON public.employees;
DROP POLICY IF EXISTS "Only admins can insert employees" ON public.employees;
DROP POLICY IF EXISTS "Only admins can update employees" ON public.employees;
DROP POLICY IF EXISTS "Only admins can delete employees" ON public.employees;

CREATE POLICY "Permitir acesso público a employees"
  ON public.employees FOR ALL
  USING (true)
  WITH CHECK (true);

-- Works: Permitir acesso público
DROP POLICY IF EXISTS "Authenticated users can view works" ON public.works;
DROP POLICY IF EXISTS "Only admins can insert works" ON public.works;
DROP POLICY IF EXISTS "Only admins can update works" ON public.works;
DROP POLICY IF EXISTS "Only admins can delete works" ON public.works;

CREATE POLICY "Permitir acesso público a works"
  ON public.works FOR ALL
  USING (true)
  WITH CHECK (true);

-- Admin config: Permitir acesso público
DROP POLICY IF EXISTS "Only admins can view admin config" ON public.admin_config;
DROP POLICY IF EXISTS "Only admins can update admin config" ON public.admin_config;

CREATE POLICY "Permitir acesso público a admin_config"
  ON public.admin_config FOR ALL
  USING (true)
  WITH CHECK (true);

-- Active sessions: Permitir acesso público
DROP POLICY IF EXISTS "Users can view own active sessions" ON public.active_sessions;
DROP POLICY IF EXISTS "Authenticated users can create sessions" ON public.active_sessions;
DROP POLICY IF EXISTS "Users can update own sessions" ON public.active_sessions;
DROP POLICY IF EXISTS "Admins can delete sessions" ON public.active_sessions;

CREATE POLICY "Permitir acesso público a active_sessions"
  ON public.active_sessions FOR ALL
  USING (true)
  WITH CHECK (true);

-- Completed sessions: Permitir acesso público
DROP POLICY IF EXISTS "Users can view own completed sessions" ON public.completed_sessions;
DROP POLICY IF EXISTS "Authenticated users can create completed sessions" ON public.completed_sessions;
DROP POLICY IF EXISTS "Admins can view all completed sessions" ON public.completed_sessions;

CREATE POLICY "Permitir acesso público a completed_sessions"
  ON public.completed_sessions FOR ALL
  USING (true)
  WITH CHECK (true);