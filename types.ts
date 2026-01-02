
export enum Department {
  PRODUCTION = 'Production',
  ASSEMBLY = 'Assembly',
  QUALITY = 'Quality',
  MAINTENANCE = 'Maintenance',
  ADMIN = 'Admin',
  VISITOR = 'Visitor'
}

export enum Shift {
  SHIFT_1 = 'Shift 1 (06:00 - 14:00)',
  SHIFT_2 = 'Shift 2 (14:00 - 22:00)',
  SHIFT_3 = 'Shift 3 (22:00 - 06:00)'
}

export type Gender = 'Male' | 'Female' | 'Other';

export enum AppTheme {
  CLASSIC_LIGHT = 'Classic Light',
  STEEL_BLUE = 'Steel Blue',
  MINIMAL_SLATE = 'Minimal Slate'
}

export interface Employee {
  id: string;
  name: string;
  dept: Department;
  gender: Gender;
  location: { x: number; y: number; zone: string };
  status: 'present' | 'absent' | 'evacuated' | 'missing';
  lastSeen: string;
}

export interface VisitorLog {
  id: string;
  name: string;
  purpose: string;
  targetDept: Department;
  entryTime: string;
  entryTimestamp: number;
  exitTime?: string;
  status: 'active' | 'exited' | 'expired';
}

export interface Meal {
  id: string;
  name: string;
  type: 'Veg' | 'Non-Veg';
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
  availableShifts: Shift[];
}

export interface Order {
  id: string;
  employeeId: string;
  mealId: string;
  shift: Shift;
  token: string;
  timestamp: string;
  status: 'pending' | 'collected';
}

export interface Zone {
  id: string;
  name: string;
  emergencyStatus: 'safe' | 'alert' | 'emergency';
  coords: { x: number; y: number; width: number; height: number };
}
