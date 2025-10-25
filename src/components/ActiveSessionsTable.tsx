import { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { TimeSession, Employee } from '@/types';
import { getActiveSessions, getEmployees } from '@/utils/storage';
import { Clock } from 'lucide-react';
import { EmployeeAvatar } from '@/components/EmployeeAvatar';
import { supabase } from '@/integrations/supabase/client';

export const ActiveSessionsTable = () => {
  const [sessions, setSessions] = useState<TimeSession[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [, setTick] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      const activeSessions = await getActiveSessions();
      const loadedEmployees = await getEmployees();
      setSessions(activeSessions);
      setEmployees(loadedEmployees);
    };

    loadData();

    // Real-time updates from Supabase
    const channel = supabase
      .channel('active_sessions_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'active_sessions',
        },
        () => {
          loadData();
        }
      )
      .subscribe();

    // Update timer every second
    const interval = setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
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
    } else if (session.status === 'paused') {
      return session.pausedTime - session.startTime - session.totalPausedDuration;
    }
    return 0;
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
              const elapsed = getElapsedTime(session);
              const employee = employees.find((e) => e.id === session.employeeId);

              return (
                <TableRow key={session.employeeId} className="hover:bg-muted/30">
                  <TableCell>
                    <div className="flex items-center gap-2 md:gap-3">
                      {employee && <EmployeeAvatar employee={employee} size="sm" />}
                      {!employee && (
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-base md:text-lg">
                          👤
                        </div>
                      )}
                      <span className="font-medium text-sm md:text-base">{session.employeeName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="text-sm md:text-base">
                        <span className="font-bold">{session.workCode}</span>
                        <span className="font-medium"> - {session.workName}</span>
                      </div>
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
