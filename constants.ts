
import { Department, Employee, AppTheme } from './types';

export const DEPT_COLORS: Record<Department, string> = {
  [Department.PRODUCTION]: '#2563EB',
  [Department.ASSEMBLY]: '#059669',
  [Department.QUALITY]: '#D97706',
  [Department.MAINTENANCE]: '#EA580C',
  [Department.ADMIN]: '#7C3AED',
  [Department.VISITOR]: '#E11D48'
};

export const THEME_CONFIGS: Record<AppTheme, any> = {
  [AppTheme.CLASSIC_LIGHT]: {
    primary: '#EA580C',
    accent: '#3b82f6',
    bg: '#F8FAFC',
    sidebar: '#FFFFFF',
    surface: '#FFFFFF',
    text: '#0F172A',
    border: '#E2E8F0'
  },
  [AppTheme.STEEL_BLUE]: {
    primary: '#1E40AF',
    accent: '#EA580C',
    bg: '#F0F9FF',
    sidebar: '#FFFFFF',
    surface: '#FFFFFF',
    text: '#1E3A8A',
    border: '#BFDBFE'
  },
  [AppTheme.MINIMAL_SLATE]: {
    primary: '#0F172A',
    accent: '#64748B',
    bg: '#F1F5F9',
    sidebar: '#F8FAFC',
    surface: '#FFFFFF',
    text: '#334155',
    border: '#CBD5E1'
  }
};

export const ZONES = [
  { id: 'Z1', name: 'Precision Machining', x: 50, y: 50, w: 200, h: 150 },
  { id: 'Z2', name: 'Main Assembly Line', x: 260, y: 50, w: 300, h: 150 },
  { id: 'Z3', name: 'Quality Control Lab', x: 570, y: 50, w: 150, h: 150 },
  { id: 'Z4', name: 'Logistics Bay', x: 50, y: 210, w: 200, h: 250 },
  { id: 'Z5', name: 'Administrative Center', x: 260, y: 210, w: 300, h: 100 },
  { id: 'Z6', name: 'Employee Canteen', x: 570, y: 210, w: 150, h: 250 },
  { id: 'Z7', name: 'Maintenance Hub', x: 260, y: 320, w: 300, h: 140 }
];

export const INITIAL_EMPLOYEES: Employee[] = [
  { id: 'VG-EMP-101', name: 'Arun Kumar', dept: Department.PRODUCTION, gender: 'Male', location: { x: 100, y: 100, zone: 'Z1' }, status: 'present', lastSeen: '10:45 AM' },
  { id: 'VG-EMP-102', name: 'Sara Khan', dept: Department.QUALITY, gender: 'Female', location: { x: 600, y: 120, zone: 'Z3' }, status: 'present', lastSeen: '11:15 AM' },
  { id: 'VG-EMP-103', name: 'John Doe', dept: Department.ADMIN, gender: 'Male', location: { x: 300, y: 250, zone: 'Z5' }, status: 'present', lastSeen: '09:30 AM' },
  { id: 'V-VIS-501', name: 'Suresh Raina', dept: Department.VISITOR, gender: 'Male', location: { x: 350, y: 230, zone: 'Z5' }, status: 'present', lastSeen: '12:00 PM' },
  { id: 'VG-EMP-104', name: 'Rahul V', dept: Department.MAINTENANCE, gender: 'Male', location: { x: 280, y: 350, zone: 'Z7' }, status: 'present', lastSeen: '11:45 AM' },
  { id: 'VG-EMP-105', name: 'Meena S', dept: Department.ASSEMBLY, gender: 'Female', location: { x: 400, y: 100, zone: 'Z2' }, status: 'present', lastSeen: '10:55 AM' },
  { id: 'VG-EMP-106', name: 'Priya R', dept: Department.PRODUCTION, gender: 'Female', location: { x: 150, y: 80, zone: 'Z1' }, status: 'present', lastSeen: '11:10 AM' },
  { id: 'VG-EMP-107', name: 'Anjali M', dept: Department.ASSEMBLY, gender: 'Female', location: { x: 450, y: 120, zone: 'Z2' }, status: 'present', lastSeen: '11:05 AM' },
  { id: 'VG-EMP-108', name: 'Vikram S', dept: Department.QUALITY, gender: 'Male', location: { x: 580, y: 60, zone: 'Z3' }, status: 'present', lastSeen: '10:45 AM' },
];

export const MEALS = [
  { id: 'M1', name: 'Masala Dosa', type: 'Veg', category: 'Breakfast', availableShifts: [] },
  { id: 'M2', name: 'Kerala Thali', type: 'Veg', category: 'Lunch', availableShifts: [] },
  { id: 'M3', name: 'Chicken Biryani', type: 'Non-Veg', category: 'Lunch', availableShifts: [] },
  { id: 'M4', name: 'Chapati & Curry', type: 'Veg', category: 'Dinner', availableShifts: [] },
  { id: 'M5', name: 'Egg Fried Rice', type: 'Non-Veg', category: 'Dinner', availableShifts: [] },
];
