import { useState } from 'react';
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
  const navigate = useNavigate();
  const adminConfig = getAdminConfig();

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
          correctPin={adminConfig.pin}
          onSuccess={handlePinSuccess}
          onBack={handleBack}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <Button variant="ghost" onClick={handleBack} className="mb-6">
          <ArrowLeft className="mr-2 h-5 w-5" />
          Voltar ao Início
        </Button>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Administração</h1>
          <p className="text-muted-foreground">Gerir colaboradores, relatórios e configurações</p>
        </div>

        <Tabs defaultValue="employees" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="employees" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Colaboradores
            </TabsTrigger>
            <TabsTrigger value="works" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Obras
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Relatórios
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Configurações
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
