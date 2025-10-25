import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Work, TimeSession } from '@/types';
import { ArrowLeft, Play, Pause, Square } from 'lucide-react';
import { toast } from 'sonner';
import { saveCompletedSession } from '@/utils/storage';
import { format } from 'date-fns';
import { EmployeeWeeklySchedule } from '@/components/EmployeeWeeklySchedule';

interface WorkTimerProps {
  employeeId: string;
  employeeName: string;
  works: Work[];
  onBack: () => void;
}

const STORAGE_KEY = 'urbanedge_sessions';

export const WorkTimer = ({ employeeId, employeeName, works, onBack }: WorkTimerProps) => {
  const [selectedWork, setSelectedWork] = useState<string>('');
  const [session, setSession] = useState<TimeSession | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    const savedSessions = localStorage.getItem(STORAGE_KEY);
    if (savedSessions) {
      const sessions: TimeSession[] = JSON.parse(savedSessions);
      const existingSession = sessions.find((s) => s.employeeId === employeeId && s.status !== 'stopped');
      if (existingSession) {
        setSession(existingSession);
        setSelectedWork(existingSession.workId);
      }
    }
  }, [employeeId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (session && session.status === 'running') {
      interval = setInterval(() => {
        const now = Date.now();
        const running = now - session.startTime - session.totalPausedDuration;
        setElapsedTime(running);
      }, 100);
    } else if (session && session.status === 'paused') {
      const running = session.pausedTime - session.startTime - session.totalPausedDuration;
      setElapsedTime(running);
    }

    return () => clearInterval(interval);
  }, [session]);

  const saveSession = (newSession: TimeSession | null) => {
    const savedSessions = localStorage.getItem(STORAGE_KEY);
    let sessions: TimeSession[] = savedSessions ? JSON.parse(savedSessions) : [];

    sessions = sessions.filter((s) => s.employeeId !== employeeId || s.status === 'stopped');

    if (newSession) {
      sessions.push(newSession);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    setSession(newSession);
  };

  const handleStart = () => {
    if (!selectedWork) {
      toast.error('Selecione uma obra');
      return;
    }

    const newSession: TimeSession = {
      employeeId,
      workId: selectedWork,
      startTime: Date.now(),
      pausedTime: 0,
      totalPausedDuration: 0,
      status: 'running',
    };

    saveSession(newSession);
    toast.success('Tempo iniciado');
  };

  const handlePause = () => {
    if (session) {
      const newSession = {
        ...session,
        pausedTime: Date.now(),
        status: 'paused' as const,
      };
      saveSession(newSession);
      toast.info('Tempo pausado');
    }
  };

  const handleResume = () => {
    if (session) {
      const pauseDuration = Date.now() - session.pausedTime;
      const newSession = {
        ...session,
        totalPausedDuration: session.totalPausedDuration + pauseDuration,
        status: 'running' as const,
      };
      saveSession(newSession);
      toast.success('Tempo retomado');
    }
  };

  const handleStop = async () => {
    if (session) {
      const endTime = session.status === 'running' ? Date.now() : session.pausedTime;
      const finalTime = endTime - session.startTime - session.totalPausedDuration;

      const hours = Math.floor(finalTime / 3600000);
      const minutes = Math.floor((finalTime % 3600000) / 60000);

      const selectedWorkData = works.find((w) => w.id === session.workId);
      
      // Save completed session
      await saveCompletedSession({
        employeeId: session.employeeId,
        employeeName: employeeName,
        workId: session.workId,
        workName: selectedWorkData?.name || 'Desconhecida',
        workCode: selectedWorkData?.code,
        startTime: session.startTime,
        endTime: endTime,
        totalDuration: finalTime,
        date: format(new Date(), 'yyyy-MM-dd'),
      });

      saveSession(null);
      setElapsedTime(0);
      toast.success(`Tempo registado: ${hours}h ${minutes}m`);
    }
  };

  const formatTime = (ms: number) => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const selectedWorkData = works.find((w) => w.id === selectedWork);

  return (
    <div className="flex flex-col items-center gap-6 md:gap-8 w-full max-w-7xl">
      <Button variant="ghost" onClick={onBack} className="self-start">
        <ArrowLeft className="mr-2 h-4 w-4 md:h-5 md:w-5" />
        Voltar
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 w-full">
        <Card className="p-4 sm:p-6 md:p-8 w-full">
        <h2 className="text-xl md:text-2xl font-bold mb-2 text-foreground">{employeeName}</h2>
        <p className="text-sm md:text-base text-muted-foreground mb-6 md:mb-8">Registo de horas</p>

        <div className="space-y-6 md:space-y-8">
          <div>
            <label className="block text-sm md:text-base font-medium mb-2 text-foreground">
              Selecione a obra
            </label>
            <Select value={selectedWork} onValueChange={setSelectedWork} disabled={!!session}>
              <SelectTrigger className="w-full h-12 md:h-14 text-base md:text-lg">
                <SelectValue placeholder="Escolha uma obra" />
              </SelectTrigger>
              <SelectContent>
                {works.map((work) => (
                  <SelectItem key={work.id} value={work.id} className="text-base md:text-lg py-2 md:py-3">
                    <div>
                      <div>
                        <span className="font-bold">{work.code || work.id}</span>
                        <span> - {work.name}</span>
                      </div>
                      <div className="text-xs md:text-sm text-muted-foreground">{work.customer}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedWorkData && (
            <div className="bg-muted p-4 md:p-6 rounded-lg">
              <div className="text-center">
                <div className="text-4xl sm:text-5xl md:text-6xl font-bold font-mono mb-3 md:mb-4 text-foreground">
                  {formatTime(elapsedTime)}
                </div>
                {session && (
                  <div className="inline-flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-background">
                    <div
                      className={`w-2.5 md:w-3 h-2.5 md:h-3 rounded-full ${
                        session.status === 'running' ? 'bg-success animate-pulse' : 'bg-warning'
                      }`}
                    />
                    <span className="text-xs md:text-sm font-medium text-foreground">
                      {session.status === 'running' ? 'Em execução' : 'Pausado'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
            {!session && (
              <Button onClick={handleStart} size="lg" className="flex-1 h-14 md:h-16 text-base md:text-lg">
                <Play className="mr-2 h-5 w-5 md:h-6 md:w-6" />
                Iniciar
              </Button>
            )}

            {session && session.status === 'running' && (
              <Button onClick={handlePause} size="lg" variant="outline" className="flex-1 h-14 md:h-16 text-base md:text-lg">
                <Pause className="mr-2 h-5 w-5 md:h-6 md:w-6" />
                Pausa
              </Button>
            )}

            {session && session.status === 'paused' && (
              <Button onClick={handleResume} size="lg" className="flex-1 h-14 md:h-16 text-base md:text-lg">
                <Play className="mr-2 h-5 w-5 md:h-6 md:w-6" />
                Retomar
              </Button>
            )}

            {session && (
              <Button onClick={handleStop} size="lg" variant="destructive" className="flex-1 h-14 md:h-16 text-base md:text-lg">
                <Square className="mr-2 h-5 w-5 md:h-6 md:w-6" />
                Parar
              </Button>
            )}
          </div>
        </div>
      </Card>

      <EmployeeWeeklySchedule employeeId={employeeId} employeeName={employeeName} />
      </div>
    </div>
  );
};
