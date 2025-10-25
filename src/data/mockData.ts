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
    code: '001',
    name: 'Obra Edifício Central',
    customer: 'Cliente A',
  },
  {
    id: '2',
    code: '002',
    name: 'Renovação Hotel Mar',
    customer: 'Cliente B',
  },
  {
    id: '3',
    code: '003',
    name: 'Construção Residencial Norte',
    customer: 'Cliente C',
  },
  {
    id: '4',
    code: '004',
    name: 'Ampliação Fábrica Sul',
    customer: 'Cliente D',
  },
  {
    id: '5',
    code: '005',
    name: 'Reabilitação Centro Histórico',
    customer: 'Cliente E',
  },
];

// Initialize data if not exists
const initializeData = async () => {
  const existingEmployees = await getEmployees();
  const existingWorks = await getWorks();

  if (existingEmployees.length === 0) {
    await saveEmployees(defaultEmployees);
  }

  if (existingWorks.length === 0) {
    await saveWorks(defaultWorks);
  }
};

initializeData();

// Export empty arrays initially, components will load data async
export const employees: Employee[] = [];
export const works: Work[] = [];
