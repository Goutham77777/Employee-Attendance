import { Employee, AttendanceRecord, Department } from './types';

export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'EMP001', name: 'Alice Johnson', role: 'Lead Frontend Engineer', department: 'Engineering', email: 'alice.j@attendsync.pro', joiningDate: '2023-01-15' },
  { id: 'EMP002', name: 'Bob Smith', role: 'Account Executive', department: 'Sales', email: 'bob.s@attendsync.pro', joiningDate: '2023-02-10' },
  { id: 'EMP003', name: 'Charlie Davis', role: 'SEO Specialist', department: 'Marketing', email: 'charlie.d@attendsync.pro', joiningDate: '2023-03-05' },
  { id: 'EMP004', name: 'Diana Prince', role: 'HR Director', department: 'Human Resources', email: 'diana.p@attendsync.pro', joiningDate: '2023-04-20' },
  { id: 'EMP005', name: 'Evan Wright', role: 'Financial Analyst', department: 'Finance', email: 'evan.w@attendsync.pro', joiningDate: '2023-05-12' },
  { id: 'EMP006', name: 'Fiona Gallagher', role: 'Operations Manager', department: 'Operations', email: 'fiona.g@attendsync.pro', joiningDate: '2023-06-01' },
  { id: 'EMP007', name: 'George Miller', role: 'UI/UX Designer', department: 'Design', email: 'george.m@attendsync.pro', joiningDate: '2023-07-15' },
  { id: 'EMP008', name: 'Hannah Abbott', role: 'Customer Success Specialist', department: 'Customer Support', email: 'hannah.a@attendsync.pro', joiningDate: '2023-08-22' },
  { id: 'EMP009', name: 'Ian Wright', role: 'Legal Counsel', department: 'Legal', email: 'ian.w@attendsync.pro', joiningDate: '2023-09-10' },
  { id: 'EMP010', name: 'Jane Doe', role: 'Product Manager', department: 'Product Management', email: 'jane.d@attendsync.pro', joiningDate: '2023-10-05' },
];

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  { id: '1', employeeId: 'EMP001', date: '2024-05-20', checkIn: '2024-05-20T08:55:00', checkOut: '2024-05-20T17:30:00', status: 'present', workingHours: 8.5 },
  { id: '2', employeeId: 'EMP002', date: '2024-05-20', checkIn: '2024-05-20T09:15:00', checkOut: '2024-05-20T18:00:00', status: 'present', workingHours: 8.75 },
  { id: '3', employeeId: 'EMP003', date: '2024-05-20', status: 'absent' } as any,
  { id: '4', employeeId: 'EMP004', date: '2024-05-20', checkIn: '2024-05-20T08:30:00', checkOut: '2024-05-20T16:30:00', status: 'present', workingHours: 8.0 },
];

export const DEPARTMENTS: Department[] = [
  'Engineering', 
  'Human Resources', 
  'Marketing', 
  'Sales', 
  'Finance', 
  'Operations', 
  'Design', 
  'Product Management', 
  'Customer Support', 
  'Legal', 
  'IT Support'
];
