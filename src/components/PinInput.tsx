import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Delete } from 'lucide-react';

interface PinInputProps {
  employeeName: string;
  correctPin: string;
  onSuccess: () => void;
  onBack: () => void;
}

export const PinInput = ({ employeeName, correctPin, onSuccess, onBack }: PinInputProps) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleNumberClick = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setError(false);

      if (newPin.length === 4) {
        if (newPin === correctPin) {
          setTimeout(() => onSuccess(), 300);
        } else {
          setError(true);
          setTimeout(() => {
            setPin('');
            setError(false);
          }, 1000);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError(false);
  };

  const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-md">
      <Button
        variant="ghost"
        onClick={onBack}
        className="self-start"
      >
        <ArrowLeft className="mr-2 h-5 w-5" />
        Voltar
      </Button>

      <Card className="p-8 w-full">
        <h2 className="text-2xl font-bold text-center mb-6 text-foreground">
          Bem-vindo, {employeeName}
        </h2>
        <p className="text-center text-muted-foreground mb-8">
          Introduza o seu PIN
        </p>

        <div className="flex justify-center gap-4 mb-8">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-16 h-16 rounded-lg border-2 flex items-center justify-center text-3xl transition-colors ${
                error
                  ? 'border-destructive bg-destructive/10'
                  : pin.length > i
                  ? 'border-primary bg-primary/10'
                  : 'border-border'
              }`}
            >
              {pin.length > i && '•'}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4">
          {numbers.map((num) => (
            <Button
              key={num}
              onClick={() => handleNumberClick(num)}
              size="lg"
              className="h-16 text-2xl"
              variant="outline"
            >
              {num}
            </Button>
          ))}
          <div className="col-start-3">
            <Button
              onClick={handleDelete}
              size="lg"
              variant="outline"
              className="h-16 w-full"
            >
              <Delete className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {error && (
          <p className="text-destructive text-center mt-4 font-medium">
            PIN incorreto
          </p>
        )}
      </Card>
    </div>
  );
};
