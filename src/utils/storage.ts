import { Employee, Work, CompletedSession, AdminConfig, TimeSession } from '@/types';
import { supabase } from '@/integrations/supabase/client';

// Employees
export const getEmployees = async (): Promise<Employee[]> => {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('name');
  
  if (error) {
    console.error('Error fetching employees:', error);
    return [];
  }
  
  return data || [];
};

export const saveEmployees = async (employees: Employee[]) => {
  // Delete all existing employees
  await supabase.from('employees').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  
  // Insert new employees
  const { error } = await supabase
    .from('employees')
    .insert(employees.map(emp => ({
      id: emp.id,
      name: emp.name,
      avatar: emp.avatar,
      photo: emp.photo,
      pin: emp.pin
    })));
  
  if (error) {
    console.error('Error saving employees:', error);
  }
};

export const addEmployee = async (employee: Employee) => {
  const { error } = await supabase
    .from('employees')
    .insert({
      id: employee.id,
      name: employee.name,
      avatar: employee.avatar,
      photo: employee.photo,
      pin: employee.pin
    });
  
  if (error) {
    console.error('Error adding employee:', error);
    throw error;
  }
};

export const updateEmployee = async (employee: Employee) => {
  const { error } = await supabase
    .from('employees')
    .update({
      name: employee.name,
      avatar: employee.avatar,
      photo: employee.photo,
      pin: employee.pin
    })
    .eq('id', employee.id);
  
  if (error) {
    console.error('Error updating employee:', error);
    throw error;
  }
};

export const deleteEmployee = async (id: string) => {
  const { error } = await supabase
    .from('employees')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting employee:', error);
    throw error;
  }
};

// Works
export const getWorks = async (): Promise<Work[]> => {
  const { data, error } = await supabase
    .from('works')
    .select('*')
    .order('name');
  
  if (error) {
    console.error('Error fetching works:', error);
    return [];
  }
  
  return data || [];
};

export const saveWorks = async (works: Work[]) => {
  // Use upsert to update or insert works
  const { error } = await supabase
    .from('works')
    .upsert(works.map(work => ({
      id: work.id,
      code: work.code,
      name: work.name,
      customer: work.customer
    })), {
      onConflict: 'id'
    });
  
  if (error) {
    console.error('Error saving works:', error);
    throw error;
  }
};

// Active Sessions
export const getActiveSessions = async (): Promise<TimeSession[]> => {
  const { data, error } = await supabase
    .from('active_sessions')
    .select('*')
    .neq('status', 'stopped');
  
  if (error) {
    console.error('Error fetching active sessions:', error);
    return [];
  }
  
  return (data || []).map(d => ({
    employeeId: d.employee_id,
    employeeName: d.employee_name,
    workId: d.work_id,
    workName: d.work_name,
    workCode: d.work_code,
    startTime: d.start_time,
    pausedTime: d.paused_time,
    totalPausedDuration: d.total_paused_duration,
    status: d.status as 'running' | 'paused' | 'stopped'
  }));
};

export const getActiveSessionByEmployee = async (employeeId: string): Promise<TimeSession | null> => {
  const { data, error } = await supabase
    .from('active_sessions')
    .select('*')
    .eq('employee_id', employeeId)
    .neq('status', 'stopped')
    .maybeSingle();
  
  if (error) {
    console.error('Error fetching active session:', error);
    return null;
  }
  
  if (!data) return null;
  
  return {
    employeeId: data.employee_id,
    employeeName: data.employee_name,
    workId: data.work_id,
    workName: data.work_name,
    workCode: data.work_code,
    startTime: data.start_time,
    pausedTime: data.paused_time,
    totalPausedDuration: data.total_paused_duration,
    status: data.status as 'running' | 'paused' | 'stopped'
  };
};

export const saveActiveSession = async (session: TimeSession) => {
  const { error } = await supabase
    .from('active_sessions')
    .upsert({
      employee_id: session.employeeId,
      employee_name: session.employeeName,
      work_id: session.workId,
      work_name: session.workName,
      work_code: session.workCode,
      start_time: session.startTime,
      paused_time: session.pausedTime,
      total_paused_duration: session.totalPausedDuration,
      status: session.status
    }, {
      onConflict: 'employee_id'
    });
  
  if (error) {
    console.error('Error saving active session:', error);
    throw error;
  }
};

export const deleteActiveSession = async (employeeId: string) => {
  const { error } = await supabase
    .from('active_sessions')
    .delete()
    .eq('employee_id', employeeId);
  
  if (error) {
    console.error('Error deleting active session:', error);
    throw error;
  }
};

// Completed Sessions
export const getCompletedSessions = async (): Promise<CompletedSession[]> => {
  const { data, error } = await supabase
    .from('completed_sessions')
    .select('*')
    .order('date', { ascending: false });
  
  if (error) {
    console.error('Error fetching completed sessions:', error);
    return [];
  }
  
  return (data || []).map(d => ({
    id: d.id,
    employeeId: d.employee_id,
    employeeName: d.employee_name,
    workId: d.work_id,
    workName: d.work_name,
    workCode: d.work_code,
    startTime: d.start_time,
    endTime: d.end_time,
    totalDuration: d.total_duration,
    date: d.date
  }));
};

export const saveCompletedSession = async (session: Omit<CompletedSession, 'id'>) => {
  const { error } = await supabase
    .from('completed_sessions')
    .insert({
      employee_id: session.employeeId,
      employee_name: session.employeeName,
      work_id: session.workId,
      work_name: session.workName,
      work_code: session.workCode,
      start_time: session.startTime,
      end_time: session.endTime,
      total_duration: session.totalDuration,
      date: session.date
    });
  
  if (error) {
    console.error('Error saving completed session:', error);
  }
};

export const updateCompletedSession = async (session: CompletedSession) => {
  const { error } = await supabase
    .from('completed_sessions')
    .update({
      start_time: session.startTime,
      end_time: session.endTime,
      total_duration: session.totalDuration,
      date: session.date
    })
    .eq('id', session.id);
  
  if (error) {
    console.error('Error updating completed session:', error);
    throw error;
  }
};

export const deleteCompletedSession = async (sessionId: string) => {
  const { error } = await supabase
    .from('completed_sessions')
    .delete()
    .eq('id', sessionId);
  
  if (error) {
    console.error('Error deleting completed session:', error);
    throw error;
  }
};

export const deleteAllEmployeeSessions = async (employeeId: string) => {
  // Delete active sessions
  await supabase
    .from('active_sessions')
    .delete()
    .eq('employee_id', employeeId);
  
  // Delete completed sessions
  const { error } = await supabase
    .from('completed_sessions')
    .delete()
    .eq('employee_id', employeeId);
  
  if (error) {
    console.error('Error deleting employee sessions:', error);
    throw error;
  }
};

export const getCompletedSessionsByEmployee = async (employeeId: string): Promise<CompletedSession[]> => {
  const { data, error } = await supabase
    .from('completed_sessions')
    .select('*')
    .eq('employee_id', employeeId)
    .order('date', { ascending: false });
  
  if (error) {
    console.error('Error fetching employee sessions:', error);
    return [];
  }
  
  return (data || []).map(d => ({
    id: d.id,
    employeeId: d.employee_id,
    employeeName: d.employee_name,
    workId: d.work_id,
    workName: d.work_name,
    workCode: d.work_code,
    startTime: d.start_time,
    endTime: d.end_time,
    totalDuration: d.total_duration,
    date: d.date
  }));
};

// Admin Config
export const getAdminConfig = async (): Promise<AdminConfig> => {
  const { data, error } = await supabase
    .from('admin_config')
    .select('*')
    .limit(1)
    .single();
  
  if (error) {
    console.error('Error fetching admin config:', error);
    return { pin: '9999' };
  }
  
  return { pin: data.pin };
};

export const saveAdminConfig = async (config: AdminConfig) => {
  // Update the first (and only) admin config record
  const { data: existing } = await supabase
    .from('admin_config')
    .select('id')
    .limit(1)
    .single();
  
  if (existing) {
    const { error } = await supabase
      .from('admin_config')
      .update({ pin: config.pin })
      .eq('id', existing.id);
    
    if (error) {
      console.error('Error updating admin config:', error);
    }
  }
};
