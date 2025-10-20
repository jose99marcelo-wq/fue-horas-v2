import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getAdminConfig, saveAdminConfig } from '@/utils/storage';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';

export const SettingsManager = () => {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();

    const adminConfig = await getAdminConfig();

    if (currentPin !== adminConfig.pin) {
      toast.error('PIN atual incorreto');
      return;
    }

    if (newPin.length !== 6 || !/^\d+$/.test(newPin)) {
      toast.error('Novo PIN deve ter 6 dígitos');
      return;
    }

    if (newPin !== confirmPin) {
      toast.error('PINs não coincidem');
      return;
    }

    await saveAdminConfig({ pin: newPin });
    toast.success('PIN de administrador atualizado');

    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
  };

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-6">Configurações</h2>

      <div className="max-w-md">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Alterar PIN de Administrador</h3>
          </div>
          <form onSubmit={handleChangePin} className="space-y-4">
            <div>
              <Label htmlFor="current-pin">PIN Atual</Label>
              <Input
                id="current-pin"
                type="password"
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value)}
                placeholder="******"
                maxLength={6}
              />
            </div>
            <div>
              <Label htmlFor="new-pin">Novo PIN (6 dígitos)</Label>
              <Input
                id="new-pin"
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="******"
                maxLength={6}
              />
            </div>
            <div>
              <Label htmlFor="confirm-pin">Confirmar Novo PIN</Label>
              <Input
                id="confirm-pin"
                type="password"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value)}
                placeholder="******"
                maxLength={6}
              />
            </div>
            <Button type="submit" className="w-full">
              Atualizar PIN
            </Button>
          </form>
        </div>

        <div className="bg-muted p-4 rounded-lg">
          <h3 className="font-semibold mb-2">Informação de Segurança</h3>
          <p className="text-sm text-muted-foreground">
            O PIN de administrador é usado para aceder à área de gestão. Guarde-o num local seguro e altere-o
            regularmente.
          </p>
        </div>
      </div>
    </Card>
  );
};
