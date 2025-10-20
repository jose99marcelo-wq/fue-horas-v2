import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Users, FileText, Settings, Briefcase } from 'lucide-react';
import { PinInput } from '@/components/PinInput';
import { getAdminConfig } from '@/utils/storage';
import { EmployeesManager } from '@/components/admin/EmployeesManager';
import { ReportsManager } from '@/components/admin/ReportsManager';
import { SettingsManager } from '@/components/admin/SettingsManager';
import { WorksManager } from '@/components/admin/WorksManager';

const Admin = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [adminPin, setAdminPin] = useState('999999');
  const navigate = useNavigate();

  useEffect(() => {
    const loadConfig = async () => {
      const config = await getAdminConfig();
      setAdminPin(config.pin);
    };
    loadConfig();
  }, []);

  const handlePinSuccess = () => {
    setAuthenticated(true);
  };

  const handleBack = () => {
    navigate('/');
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <PinInput
          employeeName="Administrador"
          correctPin={adminPin}
          onSuccess={handlePinSuccess}
          onBack={handleBack}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <Button variant="ghost" onClick={handleBack} className="mb-4 md:mb-6">
          <ArrowLeft className="mr-2 h-4 w-4 md:h-5 md:w-5" />
          Voltar ao Início
        </Button>

        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2">Administração</h1>
          <p className="text-sm md:text-base text-muted-foreground">Gerir colaboradores, relatórios e configurações</p>
        </div>

        <Tabs defaultValue="employees" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 mb-6 md:mb-8">
            <TabsTrigger value="employees" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <Users className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">Colaboradores</span>
              <span className="sm:hidden">Colabs</span>
            </TabsTrigger>
            <TabsTrigger value="works" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <Briefcase className="h-3 w-3 md:h-4 md:w-4" />
              Obras
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <FileText className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">Relatórios</span>
              <span className="sm:hidden">Relat</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <Settings className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">Configurações</span>
              <span className="sm:hidden">Config</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="employees">
            <EmployeesManager />
          </TabsContent>

          <TabsContent value="works">
            <WorksManager />
          </TabsContent>

          <TabsContent value="reports">
            <ReportsManager />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
