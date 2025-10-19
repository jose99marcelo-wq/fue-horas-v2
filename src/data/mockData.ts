import { Employee, Work } from '@/types';
import { getEmployees, getWorks, saveEmployees, saveWorks } from '@/utils/storage';

const defaultEmployees: Employee[] = [
  {
    id: '1',
    name: 'João Silva',
    avatar: '👨‍🔧',
    pin: '1234',
  },
  {
    id: '2',
    name: 'Maria Santos',
    avatar: '👩‍💼',
    pin: '2345',
  },
  {
    id: '3',
    name: 'Pedro Costa',
    avatar: '👨‍💻',
    pin: '3456',
  },
  {
    id: '4',
    name: 'Ana Ferreira',
    avatar: '👩‍🔧',
    pin: '4567',
  },
  {
    id: '5',
    name: 'Carlos Mendes',
    avatar: '👨‍🏭',
    pin: '5678',
  },
  {
    id: '6',
    name: 'Sofia Rodrigues',
    avatar: '👩‍🏭',
    pin: '6789',
  },
];

const defaultWorks: Work[] = [
  {
    id: '1',
    name: 'Obra Edifício Central',
    customer: 'Cliente A',
  },
  {
    id: '2',
    name: 'Renovação Hotel Mar',
    customer: 'Cliente B',
  },
  {
    id: '3',
    name: 'Construção Residencial Norte',
    customer: 'Cliente C',
  },
  {
    id: '4',
    name: 'Ampliação Fábrica Sul',
    customer: 'Cliente D',
  },
  {
    id: '5',
    name: 'Reabilitação Centro Histórico',
    customer: 'Cliente E',
  },
];

// Initialize data if not exists
const initializeData = () => {
  const existingEmployees = getEmployees();
  const existingWorks = getWorks();

  if (existingEmployees.length === 0) {
    saveEmployees(defaultEmployees);
  }

  if (existingWorks.length === 0) {
    saveWorks(defaultWorks);
  }
};

initializeData();

export const employees = getEmployees();
export const works = getWorks();
