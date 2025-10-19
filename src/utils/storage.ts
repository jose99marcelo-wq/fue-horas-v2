import { Employee, Work, CompletedSession, AdminConfig } from '@/types';

const EMPLOYEES_KEY = 'urbanedge_employees';
const WORKS_KEY = 'urbanedge_works';
const COMPLETED_SESSIONS_KEY = 'urbanedge_completed_sessions';
const ADMIN_CONFIG_KEY = 'urbanedge_admin_config';

// Employees
export const getEmployees = (): Employee[] => {
  const data = localStorage.getItem(EMPLOYEES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveEmployees = (employees: Employee[]) => {
  localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(employees));
};

// Works
export const getWorks = (): Work[] => {
  const data = localStorage.getItem(WORKS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveWorks = (works: Work[]) => {
  localStorage.setItem(WORKS_KEY, JSON.stringify(works));
};

// Completed Sessions
export const getCompletedSessions = (): CompletedSession[] => {
  const data = localStorage.getItem(COMPLETED_SESSIONS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveCompletedSession = (session: CompletedSession) => {
  const sessions = getCompletedSessions();
  sessions.push(session);
  localStorage.setItem(COMPLETED_SESSIONS_KEY, JSON.stringify(sessions));
};

// Admin Config
export const getAdminConfig = (): AdminConfig => {
  const data = localStorage.getItem(ADMIN_CONFIG_KEY);
  return data ? JSON.parse(data) : { pin: '9999' };
};

export const saveAdminConfig = (config: AdminConfig) => {
  localStorage.setItem(ADMIN_CONFIG_KEY, JSON.stringify(config));
};
