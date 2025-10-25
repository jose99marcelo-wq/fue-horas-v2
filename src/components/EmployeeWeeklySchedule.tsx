import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { getCompletedSessions, getWorks } from '@/utils/storage';
import { CompletedSession, Work } from '@/types';
import { format, startOfWeek, addDays, isSameDay, parseISO, endOfWeek, isWithinInterval } from 'date-fns';
import { pt } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar, Clock } from 'lucide-react';

interface EmployeeWeeklyScheduleProps {
  employeeId: string;
  employeeName: string;
}

export const EmployeeWeeklySchedule = ({ employeeId, employeeName }: EmployeeWeeklyScheduleProps) => {
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());
  const [gridData, setGridData] = useState<Record<string, string | null>>({});
  const [works, setWorks] = useState<Work[]>([]);
  const [workHoursSummary, setWorkHoursSummary] = useState<{ workCode: string; workName: string; totalHours: number }[]>([]);

  useEffect(() => {
    loadWorks();
  }, []);

  useEffect(() => {
    loadGridData();
    loadWorkHoursSummary();
  }, [employeeId, selectedWeek]);

  const loadWorks = async () => {
    const loadedWorks = await getWorks();
    setWorks(loadedWorks);
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 7; hour < 20; hour++) {
      slots.push({
        start: `${hour}:30`,
        end: `${hour + 1}:30`,
        startMinutes: hour * 60 + 30,
        endMinutes: (hour + 1) * 60 + 30
      });
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const getWeekStart = (date: Date) => {
    return startOfWeek(date, { weekStartsOn: 1 });
  };

  const weekStart = getWeekStart(selectedWeek);

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getWorkCodeForSlot = async (day: Date, slotStart: number, slotEnd: number) => {
    const allSessions = await getCompletedSessions();
    const employeeSessions = allSessions.filter(s => s.employeeId === employeeId);

    for (const session of employeeSessions) {
      const sessionDate = parseISO(session.date);
      if (!isSameDay(sessionDate, day)) continue;

      const startDate = new Date(session.startTime);
      const endDate = new Date(session.endTime);
      
      const sessionStartMinutes = startDate.getHours() * 60 + startDate.getMinutes();
      const sessionEndMinutes = endDate.getHours() * 60 + endDate.getMinutes();

      // Check if session overlaps with this time slot
      if (sessionStartMinutes < slotEnd && sessionEndMinutes > slotStart) {
        const work = works.find(w => w.id === session.workId);
        return work?.code || session.workId;
      }
    }
    return null;
  };

  const loadGridData = async () => {
    const data: Record<string, string | null> = {};
    for (const slot of timeSlots) {
      for (let i = 0; i < weekDays.length; i++) {
        const key = `${i}-${slot.startMinutes}`;
        data[key] = await getWorkCodeForSlot(weekDays[i], slot.startMinutes, slot.endMinutes);
      }
    }
    setGridData(data);
  };

  const loadWorkHoursSummary = async () => {
    const allSessions = await getCompletedSessions();
    const weekStart = getWeekStart(selectedWeek);
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
    
    const weekSessions = allSessions.filter((session) => {
      if (session.employeeId !== employeeId) return false;
      const sessionDate = parseISO(session.date);
      return isWithinInterval(sessionDate, { start: weekStart, end: weekEnd });
    });

    const workSummary = new Map<string, { workCode: string; workName: string; totalHours: number }>();

    weekSessions.forEach(session => {
      const work = works.find(w => w.id === session.workId);
      const workCode = work?.code || session.workId;
      const existing = workSummary.get(session.workId);
      const hours = session.totalDuration / 3600000;

      if (existing) {
        existing.totalHours += hours;
      } else {
        workSummary.set(session.workId, {
          workCode,
          workName: session.workName,
          totalHours: hours
        });
      }
    });

    setWorkHoursSummary(Array.from(workSummary.values()).sort((a, b) => b.totalHours - a.totalHours));
  };

  const goToPreviousWeek = () => {
    setSelectedWeek(new Date(selectedWeek.getTime() - 7 * 24 * 60 * 60 * 1000));
  };

  const goToCurrentWeek = () => {
    setSelectedWeek(new Date());
  };

  const goToNextWeek = () => {
    setSelectedWeek(new Date(selectedWeek.getTime() + 7 * 24 * 60 * 60 * 1000));
  };

  return (
    <Card className="p-4 md:p-6 w-full">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg md:text-xl font-bold text-foreground">{employeeName}</h3>
            <p className="text-sm text-muted-foreground">Horário Semanal</p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-md">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium whitespace-nowrap">
                {format(weekStart, 'dd MMM', { locale: pt })} - {format(addDays(weekStart, 6), 'dd MMM yyyy', { locale: pt })}
              </span>
            </div>
            <Button variant="outline" size="sm" onClick={goToCurrentWeek}>
              Hoje
            </Button>
            <Button variant="outline" size="sm" onClick={goToNextWeek}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="border rounded-lg overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24 md:w-32 sticky left-0 bg-background z-10 border-r">
                  Horário
                </TableHead>
                {weekDays.map((day, index) => (
                  <TableHead key={index} className="text-center min-w-20 md:min-w-28">
                    <div className="font-semibold text-xs md:text-sm">
                      {format(day, 'EEE', { locale: pt })}
                    </div>
                    <div className="text-xs text-muted-foreground font-normal">
                      {format(day, 'dd/MM', { locale: pt })}
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {timeSlots.map((slot, slotIndex) => (
                <TableRow key={slotIndex}>
                  <TableCell className="text-xs md:text-sm font-medium sticky left-0 bg-background z-10 border-r">
                    <div>{slot.start}</div>
                    <div className="text-muted-foreground">{slot.end}</div>
                  </TableCell>
                  {weekDays.map((day, dayIndex) => {
                    const workCode = gridData[`${dayIndex}-${slot.startMinutes}`];
                    return (
                      <TableCell 
                        key={dayIndex} 
                        className={`text-center text-xs md:text-sm ${
                          workCode 
                            ? 'bg-primary/10 font-semibold text-primary' 
                            : 'text-muted-foreground'
                        }`}
                      >
                        {workCode || '-'}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="bg-muted/50 p-3 rounded-lg">
          <p className="text-xs md:text-sm text-muted-foreground">
            Esta tabela mostra automaticamente o código da obra executada em cada período de tempo durante a semana.
          </p>
        </div>

        {workHoursSummary.length > 0 && (
          <div className="border rounded-lg overflow-auto">
            <div className="p-3 md:p-4 border-b bg-muted/50">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <h4 className="font-semibold text-sm md:text-base">Resumo Semanal</h4>
              </div>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">
                Somatório de horas por obra
              </p>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs md:text-sm">Código</TableHead>
                  <TableHead className="text-xs md:text-sm">Obra</TableHead>
                  <TableHead className="text-right text-xs md:text-sm">Total Horas</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workHoursSummary.map((work, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-semibold text-xs md:text-sm text-primary">
                      {work.workCode}
                    </TableCell>
                    <TableCell className="text-xs md:text-sm">{work.workName}</TableCell>
                    <TableCell className="text-right font-semibold text-xs md:text-sm">
                      {work.totalHours.toFixed(2)}h
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-muted/50 font-bold">
                  <TableCell colSpan={2} className="text-xs md:text-sm">Total Geral</TableCell>
                  <TableCell className="text-right text-xs md:text-sm">
                    {workHoursSummary.reduce((acc, work) => acc + work.totalHours, 0).toFixed(2)}h
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </Card>
  );
};
