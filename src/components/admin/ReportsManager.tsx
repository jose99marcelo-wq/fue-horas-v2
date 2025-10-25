import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getEmployees, getCompletedSessions } from '@/utils/storage';
import { Employee, CompletedSession } from '@/types';
import { Download, Calendar, FileText, Grid3x3 } from 'lucide-react';
import { toast } from 'sonner';
import { format, startOfWeek, endOfWeek, isWithinInterval, parseISO, addDays, isSameDay } from 'date-fns';
import { pt } from 'date-fns/locale';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const ReportsManager = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'pdf' | 'grid'>('pdf');

  useEffect(() => {
    const loadData = async () => {
      const loadedEmployees = await getEmployees();
      setEmployees(loadedEmployees);
    };
    loadData();
  }, []);

  const getWeekRange = (date: Date) => {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    const end = endOfWeek(date, { weekStartsOn: 1 });
    return { start, end };
  };

  const filterSessionsByWeek = (sessions: CompletedSession[], weekDate: Date) => {
    const { start, end } = getWeekRange(weekDate);
    return sessions.filter((session) => {
      const sessionDate = parseISO(session.date);
      return isWithinInterval(sessionDate, { start, end });
    });
  };

  const formatDurationForPDF = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    return `${String(hours).padStart(2, '0')}h:${String(minutes).padStart(2, '0')}min:${String(seconds).padStart(2, '0')}s`;
  };

  const generatePDF = (sessions: CompletedSession[], employeeName?: string) => {
    if (sessions.length === 0) {
      toast.error('Sem dados para exportar neste período');
      return;
    }

    const { start, end } = getWeekRange(selectedWeek);
    const weekRange = `${format(start, 'dd/MM/yyyy', { locale: pt })} - ${format(end, 'dd/MM/yyyy', { locale: pt })}`;

    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.text('Relatório Semanal', 14, 20);
    
    doc.setFontSize(12);
    doc.text(weekRange, 14, 28);
    
    if (employeeName) {
      doc.text(`Colaborador: ${employeeName}`, 14, 36);
    }

    // Group sessions by work
    const workSummary = new Map<string, { workCode: string; workName: string; totalMilliseconds: number; sessions: CompletedSession[] }>();
    
    sessions.forEach(session => {
      const workCode = session.workCode || session.workId;
      const existing = workSummary.get(session.workId);
      
      if (existing) {
        existing.totalMilliseconds += session.totalDuration;
        existing.sessions.push(session);
      } else {
        workSummary.set(session.workId, {
          workCode,
          workName: session.workName,
          totalMilliseconds: session.totalDuration,
          sessions: [session]
        });
      }
    });

    // Detailed sessions table
    const tableData = sessions.map((session) => [
      format(parseISO(session.date), 'dd/MM/yyyy', { locale: pt }),
      session.employeeName,
      session.workCode || session.workId,
      session.workName,
      formatDurationForPDF(session.totalDuration)
    ]);

    autoTable(doc, {
      startY: employeeName ? 42 : 34,
      head: [['Data', 'Colaborador', 'Código', 'Obra', 'Tempo']],
      body: tableData,
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 2 },
      headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold' }
    });

    // Work summary table
    const summaryData = Array.from(workSummary.values()).map(work => [
      work.workCode,
      work.workName,
      formatDurationForPDF(work.totalMilliseconds)
    ]);

    const finalY = (doc as any).lastAutoTable.finalY || 42;

    doc.setFontSize(14);
    doc.text('Resumo por Obra', 14, finalY + 10);

    autoTable(doc, {
      startY: finalY + 15,
      head: [['Código Obra', 'Nome da Obra', 'Total de Horas']],
      body: summaryData,
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 2 },
      headStyles: { fillColor: [52, 152, 219], textColor: 255, fontStyle: 'bold' }
    });

    // Total row
    const totalMilliseconds = Array.from(workSummary.values()).reduce((acc, work) => acc + work.totalMilliseconds, 0);
    
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY,
      body: [['Total Geral', '', formatDurationForPDF(totalMilliseconds)]],
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 2, fontStyle: 'bold' },
      columnStyles: { 0: { fillColor: [236, 240, 241] } }
    });

    const filename = employeeName
      ? `relatorio_${employeeName.replace(/\s+/g, '_')}_${format(start, 'yyyy-MM-dd')}.pdf`
      : `relatorio_geral_${format(start, 'yyyy-MM-dd')}.pdf`;

    doc.save(filename);
    toast.success('Relatório PDF exportado com sucesso');
  };

  const handleExport = async () => {
    const allSessions = await getCompletedSessions();
    const weekSessions = filterSessionsByWeek(allSessions, selectedWeek);

    if (selectedEmployee === 'all') {
      generatePDF(weekSessions);
    } else {
      const employee = employees.find((e) => e.id === selectedEmployee);
      const employeeSessions = weekSessions.filter((s) => s.employeeId === selectedEmployee);
      generatePDF(employeeSessions, employee?.name);
    }
  };

  const handleExportAll = async () => {
    const allSessions = await getCompletedSessions();
    const weekSessions = filterSessionsByWeek(allSessions, selectedWeek);

    employees.forEach((employee) => {
      const employeeSessions = weekSessions.filter((s) => s.employeeId === employee.id);
      if (employeeSessions.length > 0) {
        generatePDF(employeeSessions, employee.name);
      }
    });

    toast.success(`Exportados ${employees.length} relatórios em PDF`);
  };

  // Generate time slots from 7:30 to 19:30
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

  // Get work code for a specific employee, day and time slot
  const getWorkCodeForSlot = async (employeeId: string, day: Date, slotStart: number, slotEnd: number) => {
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
        return session.workCode || session.workId;
      }
    }
    return null;
  };

  // Calculate hours summary by work for selected employee and week
  const getWorkHoursSummary = async () => {
    if (selectedEmployee === 'all') return [];
    
    const allSessions = await getCompletedSessions();
    const weekSessions = filterSessionsByWeek(allSessions, selectedWeek);
    const employeeSessions = weekSessions.filter(s => s.employeeId === selectedEmployee);

    const workSummary = new Map<string, { workCode: string; workName: string; totalMilliseconds: number }>();

    employeeSessions.forEach(session => {
      const workCode = session.workCode || session.workId;
      const existing = workSummary.get(session.workId);
      const duration = session.totalDuration;

      if (existing) {
        existing.totalMilliseconds += duration;
      } else {
        workSummary.set(session.workId, {
          workCode,
          workName: session.workName,
          totalMilliseconds: duration
        });
      }
    });

    return Array.from(workSummary.values()).sort((a, b) => b.totalMilliseconds - a.totalMilliseconds);
  };

  const [workHoursSummary, setWorkHoursSummary] = useState<{ workCode: string; workName: string; totalMilliseconds: number }[]>([]);
  const [gridData, setGridData] = useState<Record<string, string | null>>({});

  useEffect(() => {
    if (viewMode === 'grid' && selectedEmployee !== 'all') {
      // Load grid data and work hours summary
      const loadGridData = async () => {
        const data: Record<string, string | null> = {};
        for (const slot of timeSlots) {
          for (let i = 0; i < weekDays.length; i++) {
            const key = `${i}-${slot.startMinutes}`;
            data[key] = await getWorkCodeForSlot(selectedEmployee, weekDays[i], slot.startMinutes, slot.endMinutes);
          }
        }
        setGridData(data);
        
        const summary = await getWorkHoursSummary();
        setWorkHoursSummary(summary);
      };
      loadGridData();
    }
  }, [selectedEmployee, selectedWeek, viewMode]);

  const { start, end} = getWeekRange(selectedWeek);

  // Generate days of the week
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    return addDays(start, i);
  });

  const formatDuration = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    return `${String(hours).padStart(2, '0')}h:${String(minutes).padStart(2, '0')}min:${String(seconds).padStart(2, '0')}s`;
  };

  return (
    <Card className="p-4 md:p-6">
      <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Relatórios Semanais</h2>

      <div className="space-y-4 md:space-y-6">
        {/* View Mode Toggle */}
        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            variant={viewMode === 'pdf' ? 'default' : 'outline'}
            onClick={() => setViewMode('pdf')}
            className="flex-1 sm:flex-none"
          >
            <FileText className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Exportar PDF</span>
            <span className="sm:hidden">PDF</span>
          </Button>
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            onClick={() => setViewMode('grid')}
            className="flex-1 sm:flex-none"
          >
            <Grid3x3 className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Grade Horária</span>
            <span className="sm:hidden">Grade</span>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>Semana</Label>
            <div className="flex items-center gap-2 mt-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                {format(start, 'dd MMM', { locale: pt })} - {format(end, 'dd MMM yyyy', { locale: pt })}
              </span>
            </div>
            <div className="flex gap-2 mt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedWeek(new Date(selectedWeek.getTime() - 7 * 24 * 60 * 60 * 1000))}
              >
                Semana Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedWeek(new Date())}
              >
                Semana Atual
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedWeek(new Date(selectedWeek.getTime() + 7 * 24 * 60 * 60 * 1000))}
              >
                Próxima Semana
              </Button>
            </div>
          </div>

          <div>
            <Label>Colaborador</Label>
            <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Colaboradores</SelectItem>
                {employees.map((employee) => (
                  <SelectItem key={employee.id} value={employee.id}>
                    {employee.avatar} {employee.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* PDF Export View */}
        {viewMode === 'pdf' && (
          <>
            <div className="flex gap-4">
              <Button onClick={handleExport} className="flex-1">
                <Download className="mr-2 h-4 w-4" />
                Exportar Selecionado
              </Button>
              <Button onClick={handleExportAll} variant="outline" className="flex-1">
                <Download className="mr-2 h-4 w-4" />
                Exportar Todos (Individual)
              </Button>
            </div>

            <div className="bg-muted p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Informações do Relatório PDF</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Tabela detalhada de todas as sessões</li>
                <li>• Código e nome da obra de cada registo</li>
                <li>• Resumo consolidado por obra</li>
                <li>• Total geral de horas no formato 00h:00min:00s</li>
              </ul>
            </div>
          </>
        )}

        {/* Grid View */}
        {viewMode === 'grid' && selectedEmployee !== 'all' && (
          <>
            <div className="border rounded-lg overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-32 sticky left-0 bg-background z-10 border-r">Horário</TableHead>
                    {weekDays.map((day, index) => (
                      <TableHead key={index} className="text-center min-w-32">
                        <div className="font-semibold">{format(day, 'EEEE', { locale: pt })}</div>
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
                      <TableCell className="font-medium sticky left-0 bg-background z-10 border-r">
                        {slot.start} - {slot.end}
                      </TableCell>
                      {weekDays.map((day, dayIndex) => {
                        const workCode = gridData[`${dayIndex}-${slot.startMinutes}`];
                        return (
                          <TableCell 
                            key={dayIndex} 
                            className={`text-center ${workCode ? 'bg-primary/10 font-medium' : 'text-muted-foreground'}`}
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

            {/* Work Hours Summary Table */}
            {workHoursSummary.length > 0 && (
              <div className="border rounded-lg overflow-auto">
                <div className="p-4 border-b bg-muted/50">
                  <h3 className="font-semibold">Somatório de Horas por Obra</h3>
                  <p className="text-sm text-muted-foreground">Total de horas trabalhadas em cada obra na semana selecionada</p>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Código Obra</TableHead>
                      <TableHead>Nome da Obra</TableHead>
                      <TableHead className="text-right">Total de Horas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {workHoursSummary.map((work, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{work.workCode}</TableCell>
                        <TableCell>{work.workName}</TableCell>
                        <TableCell className="text-right font-semibold">{formatDuration(work.totalMilliseconds)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-muted/50 font-bold">
                      <TableCell colSpan={2}>Total Geral</TableCell>
                      <TableCell className="text-right">
                        {formatDuration(workHoursSummary.reduce((acc, work) => acc + work.totalMilliseconds, 0))}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            )}
          </>
        )}

        {/* Message when grid view is active but "all" is selected */}
        {viewMode === 'grid' && selectedEmployee === 'all' && (
          <div className="border rounded-lg p-8 text-center text-muted-foreground">
            <Grid3x3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">Selecione um Colaborador</p>
            <p className="text-sm">Escolha um colaborador específico para visualizar a grade horária semanal</p>
          </div>
        )}
      </div>
    </Card>
  );
};