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

    const loadData = async () => {
      loadSessions();
      const loadedEmployees = await getEmployees();
      const loadedWorks = await getWorks();
      setEmployees(loadedEmployees);
      setWorks(loadedWorks);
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
    <Card className="w-full max-w-7xl mb-6 md:mb-8 overflow-hidden">
      <div className="bg-primary p-3 md:p-4 flex items-center gap-2 md:gap-3">
        <Clock className="h-5 w-5 md:h-6 md:w-6 text-primary-foreground" />
        <h2 className="text-lg md:text-xl font-bold text-primary-foreground">Sessões Ativas</h2>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold min-w-[150px]">Colaborador</TableHead>
              <TableHead className="font-semibold min-w-[200px]">Obra</TableHead>
              <TableHead className="font-semibold text-center min-w-[120px]">Tempo</TableHead>
              <TableHead className="font-semibold text-center min-w-[120px]">Estado</TableHead>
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
                    <div className="flex items-center gap-2 md:gap-3">
                      {employee && <EmployeeAvatar employee={employee} size="sm" />}
                      {!employee && <div className="w-8 h-8 text-base md:text-lg">👤</div>}
                      <span className="font-medium text-sm md:text-base">{employee?.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="text-sm md:text-base">
                        <span className="font-bold">{work?.code}</span>
                        <span className="font-medium"> - {work?.name}</span>
                      </div>
                      <div className="text-xs md:text-sm text-muted-foreground">{work?.customer}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="font-mono text-lg md:text-xl font-bold text-foreground">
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
