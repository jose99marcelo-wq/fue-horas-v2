import { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { TimeSession, Employee, Work } from '@/types';
import { getEmployees, getWorks } from '@/utils/storage';
import { Clock } from 'lucide-react';
import { EmployeeAvatar } from '@/components/EmployeeAvatar';

const STORAGE_KEY = 'urbanedge_sessions';

export const ActiveSessionsTable = () => {
  const [sessions, setSessions] = useState<TimeSession[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [works, setWorks] = useState<Work[]>([]);
  const [, setTick] = useState(0);

  useEffect(() => {
    const loadSessions = () => {
      const savedSessions = localStorage.getItem(STORAGE_KEY);
      if (savedSessions) {
        const allSessions: TimeSession[] = JSON.parse(savedSessions);
        const activeSessions = allSessions.filter((s) => s.status !== 'stopped');
        setSessions(activeSessions);
      } else {
        setSessions([]);
      }
    };

    const loadData = () => {
      loadSessions();
      setEmployees(getEmployees());
      setWorks(getWorks());
    };

    loadData();

    const interval = setInterval(() => {
      loadData();
      setTick((t) => t + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (ms: number) => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const getElapsedTime = (session: TimeSession) => {
    const now = Date.now();
    if (session.status === 'running') {
      return now - session.startTime - session.totalPausedDuration;
    } else {
      return session.pausedTime - session.startTime - session.totalPausedDuration;
    }
  };

  if (sessions.length === 0) {
    return null;
  }

  return (
    <Card className="w-full max-w-7xl mb-8 overflow-hidden">
      <div className="bg-primary p-4 flex items-center gap-3">
        <Clock className="h-6 w-6 text-primary-foreground" />
        <h2 className="text-xl font-bold text-primary-foreground">Sessões Ativas</h2>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Colaborador</TableHead>
              <TableHead className="font-semibold">Obra</TableHead>
              <TableHead className="font-semibold text-center">Tempo</TableHead>
              <TableHead className="font-semibold text-center">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map((session) => {
              const employee = employees.find((e) => e.id === session.employeeId);
              const work = works.find((w) => w.id === session.workId);
              const elapsed = getElapsedTime(session);

              return (
                <TableRow key={`${session.employeeId}-${session.workId}`} className="hover:bg-muted/30">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {employee && <EmployeeAvatar employee={employee} size="sm" />}
                      {!employee && <div className="w-8 h-8 text-lg">👤</div>}
                      <span className="font-medium">{employee?.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div>
                        <span className="font-bold">{work?.id}</span>
                        <span className="font-medium"> - {work?.name}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">{work?.customer}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="font-mono text-xl font-bold text-foreground">
                      {formatTime(elapsed)}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background border">
                      <div
                        className={`w-2.5 h-2.5 rounded-full ${
                          session.status === 'running' ? 'bg-success animate-pulse' : 'bg-warning'
                        }`}
                      />
                      <span className="text-sm font-medium">
                        {session.status === 'running' ? 'A trabalhar' : 'Em pausa'}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};
