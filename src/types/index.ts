export interface Employee {
  id: string;
  name: string;
  avatar: string;
  photo?: string; // base64 image data
  pin: string;
}

export interface Work {
  id: string;
  code?: string;
  name: string;
  customer: string;
}

export interface TimeSession {
  employeeId: string;
  employeeName: string;
  workId: string;
  workName: string;
  workCode?: string;
  startTime: number;
  pausedTime: number;
  totalPausedDuration: number;
  status: 'running' | 'paused' | 'stopped';
}

export interface CompletedSession {
  id: string;
  employeeId: string;
  employeeName: string;
  workId: string;
  workName: string;
  workCode?: string;
  startTime: number;
  endTime: number;
  totalDuration: number;
  date: string;
}

export interface AdminConfig {
  pin: string;
}
