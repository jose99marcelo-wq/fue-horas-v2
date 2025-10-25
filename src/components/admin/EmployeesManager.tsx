import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Employee, CompletedSession } from '@/types';
import { 
  getEmployees, 
  addEmployee, 
  updateEmployee, 
  deleteEmployee,
  deleteAllEmployeeSessions,
  getCompletedSessionsByEmployee,
  deleteCompletedSession,
  updateCompletedSession
} from '@/utils/storage';
import { Plus, Pencil, Trash2, Upload, X, Eye, EyeOff, ClipboardList, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { EmployeeAvatar } from '@/components/EmployeeAvatar';
import { format } from 'date-fns';

export const EmployeesManager = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSessionsDialogOpen, setIsSessionsDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [employeeSessions, setEmployeeSessions] = useState<CompletedSession[]>([]);
  const [editingSession, setEditingSession] = useState<CompletedSession | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    avatar: '',
    photo: '',
    pin: '',
  });
  const [showPin, setShowPin] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    const loaded = await getEmployees();
    setEmployees(loaded);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('A imagem deve ter menos de 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, photo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setFormData({ ...formData, photo: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.avatar || !formData.pin) {
      toast.error('Preencha todos os campos');
      return;
    }

    if (formData.pin.length !== 6 || !/^\d+$/.test(formData.pin)) {
      toast.error('PIN deve ter 6 dígitos');
      return;
    }

    try {
      if (editingEmployee) {
        await updateEmployee({
          ...editingEmployee,
          ...formData,
          photo: formData.photo || undefined
        });
        toast.success('Colaborador atualizado');
      } else {
        const newEmployee: Employee = {
          id: crypto.randomUUID(),
          name: formData.name,
          avatar: formData.avatar,
          photo: formData.photo || undefined,
          pin: formData.pin,
        };
        await addEmployee(newEmployee);
        toast.success('Colaborador adicionado');
      }

      await loadEmployees();
      handleCloseDialog();
    } catch (error) {
      toast.error('Erro ao guardar colaborador');
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name,
      avatar: employee.avatar,
      photo: employee.photo || '',
      pin: employee.pin,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem a certeza que deseja eliminar este colaborador?')) {
      try {
        await deleteEmployee(id);
        await loadEmployees();
        toast.success('Colaborador eliminado');
      } catch (error) {
        toast.error('Erro ao eliminar colaborador');
      }
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingEmployee(null);
    setFormData({ name: '', avatar: '', photo: '', pin: '' });
    setShowPin(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleManageSessions = async (employee: Employee) => {
    setSelectedEmployee(employee);
    const sessions = await getCompletedSessionsByEmployee(employee.id);
    setEmployeeSessions(sessions);
    setIsSessionsDialogOpen(true);
  };

  const handleClearAllData = async (employee: Employee) => {
    if (confirm(`Tem a certeza que deseja limpar TODOS os dados de ${employee.name}? Esta ação não pode ser revertida.`)) {
      try {
        await deleteAllEmployeeSessions(employee.id);
        toast.success('Todos os dados foram limpos');
        if (selectedEmployee?.id === employee.id) {
          setEmployeeSessions([]);
        }
      } catch (error) {
        toast.error('Erro ao limpar dados');
      }
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (confirm('Tem a certeza que deseja eliminar esta sessão?')) {
      try {
        await deleteCompletedSession(sessionId);
        setEmployeeSessions(employeeSessions.filter(s => s.id !== sessionId));
        toast.success('Sessão eliminada');
      } catch (error) {
        toast.error('Erro ao eliminar sessão');
      }
    }
  };

  const handleUpdateSession = async (session: CompletedSession) => {
    try {
      await updateCompletedSession(session);
      setEmployeeSessions(employeeSessions.map(s => s.id === session.id ? session : s));
      setEditingSession(null);
      toast.success('Sessão atualizada');
    } catch (error) {
      toast.error('Erro ao atualizar sessão');
    }
  };

  const formatDuration = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}h:${minutes.toString().padStart(2, '0')}min:${seconds.toString().padStart(2, '0')}s`;
  };

  return (
    <Card className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Gestão de Colaboradores</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingEmployee(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Colaborador
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingEmployee ? 'Editar Colaborador' : 'Novo Colaborador'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nome do colaborador"
                  maxLength={50}
                />
              </div>
              
              <div>
                <Label>Foto (opcional)</Label>
                <div className="space-y-3">
                  {formData.photo ? (
                    <div className="relative inline-block">
                      <img
                        src={formData.photo}
                        alt="Preview"
                        className="w-24 h-24 rounded-full object-cover border-2 border-border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                        onClick={handleRemovePhoto}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="text-4xl">{formData.avatar || '👤'}</div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Carregar Foto
                      </Button>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <p className="text-xs text-muted-foreground">
                    Máximo 5MB. Formatos: JPG, PNG, WEBP
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="avatar">Avatar (emoji fallback)</Label>
                <Input
                  id="avatar"
                  value={formData.avatar}
                  onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                  placeholder="👨‍🔧"
                  maxLength={2}
                />
              </div>
              <div>
                <Label htmlFor="pin">PIN (6 dígitos)</Label>
                <div className="relative">
                  <Input
                    id="pin"
                    type={showPin ? "text" : "password"}
                    value={formData.pin}
                    onChange={(e) => setFormData({ ...formData, pin: e.target.value })}
                    placeholder="123456"
                    maxLength={6}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowPin(!showPin)}
                  >
                    {showPin ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  {editingEmployee ? 'Atualizar' : 'Adicionar'}
                </Button>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Avatar</TableHead>
            <TableHead>Nome</TableHead>
            <TableHead>PIN</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.map((employee) => (
            <TableRow key={employee.id}>
              <TableCell>
                <EmployeeAvatar employee={employee} size="md" />
              </TableCell>
              <TableCell className="font-medium">{employee.name}</TableCell>
              <TableCell>****</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleManageSessions(employee)}
                    title="Gerir horários"
                  >
                    <ClipboardList className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(employee)}
                    title="Editar"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleClearAllData(employee)}
                    title="Limpar dados"
                  >
                    <AlertCircle className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(employee.id)}
                    title="Eliminar colaborador"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={isSessionsDialogOpen} onOpenChange={setIsSessionsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Gerir Horários - {selectedEmployee?.name}
            </DialogTitle>
          </DialogHeader>
          
          {employeeSessions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Nenhuma sessão registada para este colaborador.
            </p>
          ) : (
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Obra</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead>Início</TableHead>
                    <TableHead>Fim</TableHead>
                    <TableHead>Duração</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employeeSessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>
                        {format(new Date(session.startTime), 'dd/MM/yyyy')}
                      </TableCell>
                      <TableCell>{session.workName}</TableCell>
                      <TableCell>{session.workCode || '-'}</TableCell>
                      <TableCell>
                        {format(new Date(session.startTime), 'HH:mm')}
                      </TableCell>
                      <TableCell>
                        {format(new Date(session.endTime), 'HH:mm')}
                      </TableCell>
                      <TableCell>{formatDuration(session.totalDuration)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteSession(session.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};
