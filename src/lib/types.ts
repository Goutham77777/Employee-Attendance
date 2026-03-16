export type Department = 
  | 'Engineering' 
  | 'Human Resources' 
  | 'Marketing' 
  | 'Sales' 
  | 'Finance' 
  | 'Operations'
  | 'Design'
  | 'Product Management'
  | 'Customer Support'
  | 'Legal'
  | 'IT Support';

export interface Employee {
  id: string; // Employee ID
  name: string;
  role: string; // Job title (e.g. Senior Frontend Dev)
  department: Department;
  email: string;
  joiningDate: string;
  avatarUrl?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkIn?: string; // ISO string (optional if absent)
  checkOut?: string; // ISO string
  status: 'present' | 'absent' | 'late';
  workingHours?: number;
}

export interface AttendanceStats {
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  avgWorkingHours: number;
}
