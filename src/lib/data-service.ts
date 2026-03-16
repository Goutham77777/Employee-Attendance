'use client';

import { Employee, AttendanceRecord, AttendanceStats } from './types';
import { MOCK_EMPLOYEES, MOCK_ATTENDANCE } from './mock-data';

// ─────────────────────────────────────────────
// Data Structure Implementations
// ─────────────────────────────────────────────

/**
 * QUEUE – FIFO structure for processing check-in events in order.
 * When an employee scans their ID, the event is enqueued and then
 * dequeued sequentially to save records.
 */
class AttendanceQueue {
  private items: Array<{ employeeId: string; time: string }> = [];

  enqueue(employeeId: string, time: string) {
    this.items.push({ employeeId, time });
  }

  dequeue(): { employeeId: string; time: string } | undefined {
    return this.items.shift(); // FIFO
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

/**
 * STACK – LIFO structure for undo support.
 * When attendance is marked, the action is pushed.
 * Undo = pop the last action and remove it from storage.
 */
class UndoStack {
  private items: Array<{ action: 'checkin' | 'checkout' | 'absent'; employeeId: string; date: string }> = [];

  push(action: 'checkin' | 'checkout' | 'absent', employeeId: string, date: string) {
    this.items.push({ action, employeeId, date });
  }

  pop(): { action: 'checkin' | 'checkout' | 'absent'; employeeId: string; date: string } | undefined {
    return this.items.pop(); // LIFO
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

/**
 * BINARY SEARCH TREE – Used for analysis of employees by attendance %.
 * In-order traversal gives employees sorted by rate (ASC).
 * findBelowThreshold() efficiently identifies employees under 75%.
 */
class BSTNode {
  constructor(
    public employeeId: string,
    public attendanceRate: number,
    public left: BSTNode | null = null,
    public right: BSTNode | null = null
  ) {}
}

class AttendanceBST {
  private root: BSTNode | null = null;

  insert(employeeId: string, attendanceRate: number): void {
    this.root = this._insert(this.root, employeeId, attendanceRate);
  }

  private _insert(node: BSTNode | null, employeeId: string, attendanceRate: number): BSTNode {
    if (!node) return new BSTNode(employeeId, attendanceRate);
    if (attendanceRate < node.attendanceRate) {
      node.left = this._insert(node.left, employeeId, attendanceRate);
    } else {
      node.right = this._insert(node.right, employeeId, attendanceRate);
    }
    return node;
  }

  inOrderTraversal(): Array<{ employeeId: string; attendanceRate: number }> {
    const result: Array<{ employeeId: string; attendanceRate: number }> = [];
    this._inOrder(this.root, result);
    return result;
  }

  private _inOrder(node: BSTNode | null, result: Array<{ employeeId: string; attendanceRate: number }>): void {
    if (!node) return;
    this._inOrder(node.left, result);
    result.push({ employeeId: node.employeeId, attendanceRate: node.attendanceRate });
    this._inOrder(node.right, result);
  }

  findBelowThreshold(threshold: number): Array<{ employeeId: string; attendanceRate: number }> {
    return this.inOrderTraversal().filter(e => e.attendanceRate < threshold);
  }
}

// ─────────────────────────────────────────────
// Module-level Instances (per browser session)
// ─────────────────────────────────────────────
const checkInQueue = new AttendanceQueue();
const undoStack = new UndoStack();

// Helper
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

const getLocalEmployees = (): Employee[] => {
  if (typeof window === 'undefined') return MOCK_EMPLOYEES;
  const data = localStorage.getItem('employees');
  if (!data) {
    localStorage.setItem('employees', JSON.stringify(MOCK_EMPLOYEES));
    return MOCK_EMPLOYEES;
  }
  return JSON.parse(data);
};

const getLocalAttendance = (): AttendanceRecord[] => {
  if (typeof window === 'undefined') return MOCK_ATTENDANCE;
  const data = localStorage.getItem('attendance');
  if (!data) {
    localStorage.setItem('attendance', JSON.stringify(MOCK_ATTENDANCE));
    return MOCK_ATTENDANCE;
  }
  return JSON.parse(data);
};

export const DataService = {
  getAllAttendance: async (): Promise<AttendanceRecord[]> => {
    await delay(200);
    return getLocalAttendance();
  },

  getEmployees: async (): Promise<Employee[]> => {
    await delay(200);
    return getLocalEmployees();
  },

  /**
   * Build a BST of attendance rates for all employees.
   * Used for Dashboard Low Attendance Alerts and Reports.
   * BST allows efficient traversal and threshold queries.
   */
  getAttendanceBST: async (): Promise<{ belowThreshold: Array<{employeeId: string; name: string; rate: number}> }> => {
    await delay(100);
    const employees = getLocalEmployees();
    const records = getLocalAttendance();
    const today = new Date();
    const bst = new AttendanceBST();

    const empMap = new Map<string, string>();
    employees.forEach(emp => empMap.set(emp.id, emp.name));

    employees.forEach(emp => {
      const empRecords = records.filter(r => r.employeeId === emp.id);
      const joinDate = new Date(emp.joiningDate);
      let workDays = 0;
      const cur = new Date(joinDate);
      while (cur <= today) {
        if (cur.getDay() !== 0 && cur.getDay() !== 6) workDays++;
        cur.setDate(cur.getDate() + 1);
      }
      const presentCount = empRecords.filter(r => r.status === 'present').length;
      const totalDays = Math.max(1, workDays);  // Date-based only
      const rate = Math.min(100, Math.round((presentCount / totalDays) * 100));
      bst.insert(emp.id, rate);
    });

    const belowThreshold = bst.findBelowThreshold(75).map(e => ({
      employeeId: e.employeeId,
      name: empMap.get(e.employeeId) || 'Unknown',
      rate: e.attendanceRate
    }));

    return { belowThreshold };
  },

  saveEmployee: async (employee: Employee): Promise<void> => {
    await delay(300);
    const employees = getLocalEmployees();
    const existingIndex = employees.findIndex(e => e.id === employee.id);
    if (existingIndex >= 0) {
      employees[existingIndex] = employee;
    } else {
      employees.push(employee);
    }
    localStorage.setItem('employees', JSON.stringify(employees));
  },

  deleteEmployee: async (id: string): Promise<void> => {
    await delay(300);
    let employees = getLocalEmployees();
    employees = employees.filter(e => e.id !== id);
    localStorage.setItem('employees', JSON.stringify(employees));
  },

  /**
   * QUEUE-based Check-in:
   * 1. Enqueue the event
   * 2. Immediately dequeue and process (store record)
   * 3. Push onto Undo Stack
   */
  markCheckIn: async (employeeId: string, targetDate?: string): Promise<void> => {
    await delay(200);
    const now = new Date();
    const date = targetDate || now.toISOString().split('T')[0];
    const checkInTime = now.toISOString();

    checkInQueue.enqueue(employeeId, checkInTime);
    const event = checkInQueue.dequeue();
    if (!event) return;

    const records = getLocalAttendance();
    const key = `${employeeId}_${date}`;
    const existingIndex = records.findIndex(r => r.id === key);

    // Don't overwrite a check-in that already exists for the same day
    if (existingIndex >= 0 && records[existingIndex].checkIn) {
      return;
    }

    const newRecord: AttendanceRecord = {
      id: key,
      employeeId,
      date,
      checkIn: event.time,
      status: 'present'
    };

    if (existingIndex >= 0) {
      records[existingIndex] = { ...records[existingIndex], ...newRecord };
    } else {
      records.push(newRecord);
    }

    localStorage.setItem('attendance', JSON.stringify(records));
    undoStack.push('checkin', employeeId, date);
  },

  /**
   * Check-out: records check-out time and computes working hours.
   * working_hours = (checkOut - checkIn) / 3600000ms
   */
  markCheckOut: async (employeeId: string): Promise<number> => {
    await delay(200);
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const checkOutTime = now.toISOString();

    const records = getLocalAttendance();
    const key = `${employeeId}_${date}`;
    const existingIndex = records.findIndex(r => r.id === key);

    if (existingIndex < 0 || !records[existingIndex].checkIn) {
      throw new Error('Employee has not checked in yet.');
    }

    const checkInDate = new Date(records[existingIndex].checkIn!);
    const checkOutDate = new Date(checkOutTime);
    const workingHours = Math.round(
      ((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 3600)) * 100
    ) / 100;

    records[existingIndex] = {
      ...records[existingIndex],
      checkOut: checkOutTime,
      workingHours
    };

    localStorage.setItem('attendance', JSON.stringify(records));
    undoStack.push('checkout', employeeId, date);
    return workingHours;
  },

  markAbsent: async (employeeId: string, targetDate?: string): Promise<void> => {
    await delay(200);
    const date = targetDate || new Date().toISOString().split('T')[0];
    const records = getLocalAttendance();

    const newRecord: AttendanceRecord = {
      id: `${employeeId}_${date}`,
      employeeId,
      date,
      status: 'absent'
    };

    const existingIndex = records.findIndex(r => r.id === newRecord.id);
    if (existingIndex >= 0) {
      records[existingIndex] = { ...records[existingIndex], ...newRecord };
    } else {
      records.push(newRecord);
    }

    localStorage.setItem('attendance', JSON.stringify(records));
    undoStack.push('absent', employeeId, date);
  },

  /**
   * STACK-based Undo: pop from LIFO stack and revert last record.
   * For check-out, removes the checkOut field.
   * For check-in, removes the entire record for the day.
   */
  undoLastAction: async (employeeId: string): Promise<void> => {
    await delay(200);
    const date = new Date().toISOString().split('T')[0];
    const lastAction = undoStack.pop();

    let records = getLocalAttendance();
    const key = `${employeeId}_${date}`;
    const idx = records.findIndex(r => r.id === key);

    if (lastAction?.action === 'checkout' && idx >= 0) {
      // Revert only the checkout — keep the check-in record
      const { checkOut, workingHours, ...rest } = records[idx];
      records[idx] = rest;
    } else {
      // Revert the entire record for today
      records = records.filter(r => r.id !== key);
    }

    localStorage.setItem('attendance', JSON.stringify(records));
  },

  getStats: async (): Promise<AttendanceStats> => {
    await delay(200);
    const employees = getLocalEmployees();
    const records = getLocalAttendance();
    const today = new Date().toISOString().split('T')[0];

    const todayRecords = records.filter(r => r.date === today);
    const total = employees.length;
    const presentRecords = todayRecords.filter(r => r.status === 'present');
    const present = presentRecords.length;
    const absent = todayRecords.filter(r => r.status === 'absent').length;

    // avg_work_hours = sum(work_hours_today) / present_employees
    let computedHours = 0;
    if (present > 0) {
      const now = new Date();
      let hoursSum = 0;
      presentRecords.forEach(r => {
        if (r.workingHours) {
          hoursSum += r.workingHours;
        } else if (r.checkIn) {
          // Still working: compute elapsed hours since check-in
          const elapsed = (now.getTime() - new Date(r.checkIn).getTime()) / (1000 * 3600);
          hoursSum += elapsed;
        }
      });
      computedHours = Math.round((hoursSum / present) * 100) / 100;
    }

    return {
      totalEmployees: total,
      presentToday: present,
      absentToday: absent,
      avgWorkingHours: computedHours
    };
  }
};
