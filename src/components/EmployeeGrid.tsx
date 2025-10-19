import { Employee } from '@/types';
import { Card } from '@/components/ui/card';
import { EmployeeAvatar } from '@/components/EmployeeAvatar';

interface EmployeeGridProps {
  employees: Employee[];
  onSelect: (employee: Employee) => void;
}

export const EmployeeGrid = ({ employees, onSelect }: EmployeeGridProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 w-full max-w-5xl">
      {employees.map((employee) => (
        <Card
          key={employee.id}
          onClick={() => onSelect(employee)}
          className="cursor-pointer transition-all hover:scale-105 hover:shadow-xl active:scale-95 bg-card border-2 border-border p-6 md:p-8 flex flex-col items-center gap-3 md:gap-4"
        >
          <EmployeeAvatar employee={employee} size="xl" />
          <h3 className="text-lg md:text-xl font-semibold text-center text-foreground">
            {employee.name}
          </h3>
        </Card>
      ))}
    </div>
  );
};
