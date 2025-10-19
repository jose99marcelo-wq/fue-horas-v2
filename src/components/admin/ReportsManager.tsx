import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { getEmployees, getCompletedSessions } from '@/utils/storage';
import { Employee, CompletedSession } from '@/types';
import { Download, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { format, startOfWeek, endOfWeek, isWithinInterval, parseISO } from 'date-fns';
import { pt } from 'date-fns/locale';

export const ReportsManager = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());

  useEffect(() => {
    setEmployees(getEmployees());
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

  const generateCSV = (sessions: CompletedSession[], employeeName?: string) => {
    if (sessions.length === 0) {
      toast.error('Sem dados para exportar neste período');
      return;
    }

    const { start, end } = getWeekRange(selectedWeek);
    const weekRange = `${format(start, 'dd/MM/yyyy', { locale: pt })} - ${format(end, 'dd/MM/yyyy', { locale: pt })}`;

    const headers = ['Data', 'Colaborador', 'Obra', 'Horas'];
    const rows = sessions.map((session) => {
      const hours = (session.totalDuration / 3600000).toFixed(2);
      return [
        format(parseISO(session.date), 'dd/MM/yyyy', { locale: pt }),
        session.employeeName,
        session.workName,
        hours,
      ];
    });

    const csvContent = [
      [`Relatório Semanal - ${weekRange}`],
      employeeName ? [`Colaborador: ${employeeName}`] : [],
      [],
      headers,
      ...rows,
      [],
      ['Total de Horas:', '', '', sessions.reduce((acc, s) => acc + s.totalDuration / 3600000, 0).toFixed(2)],
    ]
      .filter((row) => row.length > 0)
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const filename = employeeName
      ? `relatorio_${employeeName.replace(/\s+/g, '_')}_${format(start, 'yyyy-MM-dd')}.csv`
      : `relatorio_geral_${format(start, 'yyyy-MM-dd')}.csv`;

    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();

    toast.success('Relatório exportado com sucesso');
  };

  const handleExport = () => {
    const allSessions = getCompletedSessions();
    const weekSessions = filterSessionsByWeek(allSessions, selectedWeek);

    if (selectedEmployee === 'all') {
      generateCSV(weekSessions);
    } else {
      const employee = employees.find((e) => e.id === selectedEmployee);
      const employeeSessions = weekSessions.filter((s) => s.employeeId === selectedEmployee);
      generateCSV(employeeSessions, employee?.name);
    }
  };

  const handleExportAll = () => {
    const allSessions = getCompletedSessions();
    const weekSessions = filterSessionsByWeek(allSessions, selectedWeek);

    employees.forEach((employee) => {
      const employeeSessions = weekSessions.filter((s) => s.employeeId === employee.id);
      if (employeeSessions.length > 0) {
        generateCSV(employeeSessions, employee.name);
      }
    });

    toast.success(`Exportados ${employees.length} relatórios`);
  };

  const { start, end } = getWeekRange(selectedWeek);

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-6">Relatórios Semanais</h2>

      <div className="space-y-6">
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
          <h3 className="font-semibold mb-2">Informações do Relatório CSV</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Data e hora de cada registo</li>
            <li>• Colaborador e obra associada</li>
            <li>• Total de horas trabalhadas</li>
            <li>• Breakdown diário por projeto</li>
          </ul>
        </div>
      </div>
    </Card>
  );
};
