import { Employee } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface EmployeeAvatarProps {
  employee: Employee;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeClasses = {
  sm: 'w-8 h-8 text-lg',
  md: 'w-12 h-12 text-2xl',
  lg: 'w-20 h-20 text-5xl',
  xl: 'w-32 h-32 text-8xl',
};

export const EmployeeAvatar = ({ employee, size = 'xl' }: EmployeeAvatarProps) => {
  if (employee.photo) {
    return (
      <Avatar className={sizeClasses[size]}>
        <AvatarImage src={employee.photo} alt={employee.name} className="object-cover" />
        <AvatarFallback className="text-2xl">{employee.avatar}</AvatarFallback>
      </Avatar>
    );
  }

  return <div className={sizeClasses[size]}>{employee.avatar}</div>;
};
