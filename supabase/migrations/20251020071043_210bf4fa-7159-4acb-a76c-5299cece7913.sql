-- Create enum for roles
CREATE TYPE public.app_role AS ENUM ('admin', 'employee');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role app_role NOT NULL DEFAULT 'employee',
  employee_id UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create user_roles table for role management
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'admin')
$$;

-- Profiles RLS policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin(auth.uid()));

-- User roles RLS policies
CREATE POLICY "Admins can manage roles"
  ON public.user_roles FOR ALL
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

-- Remove public RLS policies from employees
DROP POLICY IF EXISTS "Permitir acesso público a employees" ON public.employees;

-- New employees RLS policies
CREATE POLICY "Authenticated users can view employees"
  ON public.employees FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Only admins can insert employees"
  ON public.employees FOR INSERT
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Only admins can update employees"
  ON public.employees FOR UPDATE
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Only admins can delete employees"
  ON public.employees FOR DELETE
  USING (public.is_admin(auth.uid()));

-- Remove public RLS policies from works
DROP POLICY IF EXISTS "Permitir acesso público a works" ON public.works;

-- New works RLS policies
CREATE POLICY "Authenticated users can view works"
  ON public.works FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Only admins can insert works"
  ON public.works FOR INSERT
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Only admins can update works"
  ON public.works FOR UPDATE
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Only admins can delete works"
  ON public.works FOR DELETE
  USING (public.is_admin(auth.uid()));

-- Remove public RLS policies from admin_config
DROP POLICY IF EXISTS "Permitir acesso público a admin_config" ON public.admin_config;

-- New admin_config RLS policies
CREATE POLICY "Only admins can view admin config"
  ON public.admin_config FOR SELECT
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Only admins can update admin config"
  ON public.admin_config FOR UPDATE
  USING (public.is_admin(auth.uid()));

-- Remove public RLS policies from sessions
DROP POLICY IF EXISTS "Permitir acesso público a active_sessions" ON public.active_sessions;
DROP POLICY IF EXISTS "Permitir acesso público a completed_sessions" ON public.completed_sessions;

-- New active_sessions RLS policies
CREATE POLICY "Users can view own active sessions"
  ON public.active_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.employee_id = active_sessions.employee_id
    )
    OR public.is_admin(auth.uid())
  );

CREATE POLICY "Authenticated users can create sessions"
  ON public.active_sessions FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update own sessions"
  ON public.active_sessions FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.employee_id = active_sessions.employee_id
    )
    OR public.is_admin(auth.uid())
  );

CREATE POLICY "Admins can delete sessions"
  ON public.active_sessions FOR DELETE
  USING (public.is_admin(auth.uid()));

-- New completed_sessions RLS policies
CREATE POLICY "Users can view own completed sessions"
  ON public.completed_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.employee_id = completed_sessions.employee_id
    )
    OR public.is_admin(auth.uid())
  );

CREATE POLICY "Authenticated users can create completed sessions"
  ON public.completed_sessions FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can view all completed sessions"
  ON public.completed_sessions FOR SELECT
  USING (public.is_admin(auth.uid()));

-- Trigger to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'employee'
  );
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'employee');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger to update profile updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();