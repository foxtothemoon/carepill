export type Period = 'Morning' | 'Noon' | 'Evening' | 'Night' | 'Before bed' | string;

export interface Medication {
  id: string;
  name: string;
  periods: Period[];
  customTimes?: Record<string, string>; // Maps a period to its specific time (e.g. "Morning": "08:30", "Custom 1": "14:30")
  dose: number;
  duration?: string; // e.g., '1_day', '3_days', '1_week', '1_month', 'ongoing'
  patientId?: string; // If undefined, it's for 'self'
}

export interface UserProfile {
  name: string;
  age: string;
  forSelf: boolean;
  onboarded: boolean;
}

export interface Settings {
  fontSize: 'normal' | 'large' | 'extralarge';
  highContrast: boolean;
  reduceMotion: boolean;
  boldText: boolean;
  notifications: boolean;
  language: string;
  haptic: boolean;
  readAloud: boolean;
  darkMode: boolean;
  appMode: 'self' | 'caregiver'; // added mode switch
}

export interface Caregiver {
  id: string;
  name: string;
  contact: string;
  email?: string;
}

export interface Patient {
  id: string;
  name: string;
  contact?: string;
  email?: string;
}

export type ScreenType =
  | 'Splash'
  | 'OnboardingWho'
  | 'OnboardingName'
  | 'Dashboard'
  | 'AddMedName'
  | 'AddMedPeriods'
  | 'AddMedDose'
  | 'AddMedDuration'
  | 'AddMedSummary'
  | 'AddMedConfirm'
  | 'Calendar'
  | 'Caregivers'
  | 'AddCaregiver'
  | 'Settings'
  | 'Profile';

export interface HistoryEntry {
  [medId_period: string]: boolean; // e.g., "med1_Morning": true
}

export interface AppState {
  user: UserProfile;
  settings: Settings;
  medications: Medication[];
  history: Record<string, HistoryEntry>; // date string "YYYY-MM-DD" as key
  caregivers: Caregiver[]; // people caring for me
  patients: Patient[]; // people I care for
  activePatientId: string | null; // which patient profile is currently viewed in caregiver mode
  currentScreen: ScreenType;
  activePopup: { id: string; med: Medication; period: string } | null;
  recentlyAddedMed?: Medication | null; // For dashboard success banner
}
