import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmployeeGrid } from '@/components/EmployeeGrid';
import { PinInput } from '@/components/PinInput';
import { WorkTimer } from '@/components/WorkTimer';
import { ActiveSessionsTable } from '@/components/ActiveSessionsTable';
import { Button } from '@/components/ui/button';
import { Employee } from '@/types';
import { getEmployees, getWorks } from '@/utils/storage';
import { Clock, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import logo from '@/assets/logo.png';

type Screen = 'employees' | 'pin' | 'timer';

const Index = () => {
  const navigate = useNavigate();
  const { isAdmin, signOut } = useAuth();
  const [screen, setScreen] = useState<Screen>('employees');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [works, setWorks] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const loadedEmployees = await getEmployees();
      const loadedWorks = await getWorks();
      setEmployees(loadedEmployees);
      setWorks(loadedWorks);
    };
    loadData();
  }, []);

  const handleEmployeeSelect = (employee: Employee) => {
    setSelectedEmployee(employee);
    setScreen('pin');
  };

  const handlePinSuccess = () => {
    setScreen('timer');
  };

  const handleBack = () => {
    if (screen === 'pin') {
      setScreen('employees');
      setSelectedEmployee(null);
    } else if (screen === 'timer') {
      setScreen('employees');
      setSelectedEmployee(null);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col p-4 sm:p-6 md:p-8">
      {/* Logo e botões no cabeçalho */}
      <div className="w-full max-w-7xl mx-auto mb-4 md:mb-6 flex items-center justify-between">
        <img src={logo} alt="Urban Edge Logo" className="h-12 sm:h-16 md:h-20 w-auto" />
        <div className="flex gap-2">
          {isAdmin && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate('/admin')}
              className="rounded-full"
              title="Área de Administração"
            >
              <Settings className="h-5 w-5" />
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            onClick={() => signOut()}
            className="rounded-full"
            title="Sair"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
      
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-7xl">
          {screen === 'employees' && (
            <div className="flex flex-col items-center gap-6 md:gap-12">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 sm:gap-4 mb-4">
                  <Clock className="h-8 sm:h-10 md:h-12 w-8 sm:w-10 md:w-12 text-primary" />
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">URBAN EDGE</h1>
                </div>
                <p className="text-base sm:text-lg md:text-xl text-muted-foreground">Sistema de Registo de Horas</p>
              </div>
            <ActiveSessionsTable />
            {employees.length > 0 ? (
              <EmployeeGrid employees={employees} onSelect={handleEmployeeSelect} />
            ) : (
              <div className="text-center space-y-4">
                <p className="text-muted-foreground">Sem colaboradores registados</p>
                {isAdmin && (
                  <Button onClick={() => navigate('/admin')}>
                    <Settings className="mr-2 h-5 w-5" />
                    Ir para Administração
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {screen === 'pin' && selectedEmployee && (
          <PinInput
            employeeName={selectedEmployee.name}
            correctPin={selectedEmployee.pin}
            onSuccess={handlePinSuccess}
            onBack={handleBack}
          />
        )}

        {screen === 'timer' && selectedEmployee && (
          <WorkTimer
            employeeId={selectedEmployee.id}
            employeeName={selectedEmployee.name}
            works={works}
            onBack={handleBack}
          />
        )}
        </div>
      </div>
    </div>
  );
};

export default Index;
