import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Work } from '@/types';
import { getWorks, saveWorks } from '@/utils/storage';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const WorksManager = () => {
  const [works, setWorks] = useState<Work[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingWork, setEditingWork] = useState<Work | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    customer: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    loadWorks();
  }, []);

  const loadWorks = async () => {
    const loadedWorks = await getWorks();
    setWorks(loadedWorks);
  };

  const handleOpenDialog = (work?: Work) => {
    if (work) {
      setEditingWork(work);
      setFormData({
        code: work.code || '',
        name: work.name,
        customer: work.customer || '',
      });
    } else {
      setEditingWork(null);
      setFormData({
        code: '',
        name: '',
        customer: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingWork(null);
    setFormData({
      code: '',
      name: '',
      customer: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    if (!formData.code.trim() || !formData.name.trim()) {
      toast({
        title: 'Erro',
        description: 'Por favor, preencha o ID e o descritivo da obra.',
        variant: 'destructive',
      });
      return;
    }

    // Validate ID length
    if (formData.code.length > 50) {
      toast({
        title: 'Erro',
        description: 'O ID da obra deve ter no máximo 50 caracteres.',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingWork) {
        // Check if code changed and if new code already exists
        if (formData.code !== editingWork.code) {
          const existing = works.find(w => w.code?.toLowerCase() === formData.code.toLowerCase());
          if (existing) {
            toast({
              title: 'Erro',
              description: 'Já existe uma obra com este ID.',
              variant: 'destructive',
            });
            return;
          }
        }

        // Update existing work
        const { error } = await supabase
          .from('works')
          .update({
            code: formData.code,
            name: formData.name,
            customer: formData.customer,
          })
          .eq('id', editingWork.id);

        if (error) throw error;

        await loadWorks();
      } else {
        // Check if code already exists
        const existing = works.find(w => w.code?.toLowerCase() === formData.code.toLowerCase());
        if (existing) {
          toast({
            title: 'Erro',
            description: 'Já existe uma obra com este ID.',
            variant: 'destructive',
          });
          return;
        }

        // Insert new work
        const { error } = await supabase
          .from('works')
          .insert({
            code: formData.code,
            name: formData.name,
            customer: formData.customer,
          });

        if (error) throw error;

        await loadWorks();
      }

      handleCloseDialog();

      toast({
        title: 'Sucesso',
        description: editingWork ? 'Obra atualizada com sucesso!' : 'Obra adicionada com sucesso!',
      });
    } catch (error) {
      console.error('Error saving work:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao gravar obra. Verifique os dados e tente novamente.',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (workId: string) => {
    if (confirm('Tem a certeza que deseja eliminar esta obra?')) {
      try {
        // Delete from database
        const { error } = await supabase.from('works').delete().eq('id', workId);
        if (error) throw error;
        
        const updatedWorks = works.filter(w => w.id !== workId);
        setWorks(updatedWorks);

        toast({
          title: 'Sucesso',
          description: 'Obra eliminada com sucesso!',
        });
      } catch (error) {
        console.error('Error deleting work:', error);
        toast({
          title: 'Erro',
          description: 'Erro ao eliminar obra.',
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Gestão de Obras</CardTitle>
              <CardDescription>Adicione e gira as obras do sistema</CardDescription>
            </div>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Obra
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Obra</TableHead>
                <TableHead>Descritivo</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {works.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Nenhuma obra registada
                  </TableCell>
                </TableRow>
              ) : (
                works.map((work) => (
                  <TableRow key={work.id}>
                    <TableCell className="font-medium">{work.code}</TableCell>
                    <TableCell>{work.name}</TableCell>
                    <TableCell>{work.customer}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(work)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(work.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingWork ? 'Editar Obra' : 'Adicionar Nova Obra'}
            </DialogTitle>
            <DialogDescription>
              Preencha os dados da obra
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="workId">ID Obra *</Label>
              <Input
                id="workId"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.trim() })}
                placeholder="Ex: 001"
                maxLength={50}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descritivo *</Label>
              <Input
                id="description"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Obra Edifício Central"
                maxLength={200}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer">Cliente</Label>
              <Input
                id="customer"
                value={formData.customer}
                onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                placeholder="Ex: Cliente A"
                maxLength={200}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancelar
              </Button>
              <Button type="submit">
                {editingWork ? 'Guardar' : 'Adicionar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
