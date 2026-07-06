import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { AppState, UserProfile, Settings, Medication, Caregiver, Patient, ScreenType } from './types';
import { format } from 'date-fns';

interface AppContextType extends AppState {
  updateUser: (user: Partial<UserProfile>) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  addMedication: (med: Medication) => void;
  updateMedication: (med: Medication) => void;
  removeMedication: (id: string) => void;
  markTaken: (date: string, medId: string, period: string, taken: boolean) => void;
  addCaregiver: (caregiver: Caregiver) => void;
  removeCaregiver: (id: string) => void;
  addPatient: (patient: Patient) => void;
  removePatient: (id: string) => void;
  setActivePatient: (id: string | null) => void;
  navigate: (screen: ScreenType) => void;
  triggerDelayedNotification: (med: Medication, period: string) => void;
  closePopup: () => void;
  clearRecentlyAddedMed: () => void;
}

const defaultSettings: Settings = {
  fontSize: 'normal',
  highContrast: false,
  reduceMotion: false,
  boldText: false,
  notifications: true,
  language: 'en',
  haptic: true,
  readAloud: false,
  darkMode: false,
  appMode: 'self',
};

const defaultUser: UserProfile = {
  name: '',
  age: '',
  forSelf: true,
  onboarded: false,
};

const samplePatients: Patient[] = [
  { id: 'patient-1', name: 'Mom', contact: '081-111-2222' },
  { id: 'patient-2', name: 'Grandpa', contact: '081-333-4444' }
];

const sampleMeds: Medication[] = [
  {
    id: 'sample-1',
    name: 'Vitamin C',
    periods: ['Morning'],
    dose: 1,
    duration: 'ongoing',
  },
  {
    id: 'sample-2',
    name: 'Omega 3',
    periods: ['Morning', 'Evening'],
    dose: 2,
    duration: '1_month',
  },
  {
    id: 'sample-3',
    name: 'Lisinopril 10mg',
    periods: ['Morning'],
    dose: 1,
    duration: 'ongoing',
    patientId: 'patient-1',
  },
  {
    id: 'sample-4',
    name: 'Metformin 500mg',
    periods: ['Morning', 'Evening'],
    dose: 1,
    duration: 'ongoing',
    patientId: 'patient-2',
  }
];

const initialState: AppState = {
  user: defaultUser,
  settings: defaultSettings,
  medications: sampleMeds,
  history: {},
  caregivers: [],
  patients: samplePatients,
  activePatientId: samplePatients[0].id,
  currentScreen: 'Splash',
  activePopup: null,
  recentlyAddedMed: null,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(initialState);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('carepill_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure default properties exist for older saves
        const mergedSettings = { ...defaultSettings, ...(parsed.settings || {}) };
        setState((prev) => ({ 
          ...prev, 
          ...parsed, 
          settings: mergedSettings,
          patients: parsed.patients || [],
          activePatientId: parsed.activePatientId || null,
          currentScreen: parsed.user?.onboarded ? 'Dashboard' : 'Splash' 
        }));
      } catch (e) {
        console.error('Failed to parse saved state', e);
      }
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('carepill_state', JSON.stringify({
      user: state.user,
      settings: state.settings,
      medications: state.medications,
      history: state.history,
      caregivers: state.caregivers,
      patients: state.patients,
      activePatientId: state.activePatientId,
    }));
  }, [state.user, state.settings, state.medications, state.history, state.caregivers, state.patients, state.activePatientId]);

  const updateUser = (updates: Partial<UserProfile>) => {
    setState((s) => ({ ...s, user: { ...s.user, ...updates } }));
  };

  const updateSettings = (updates: Partial<Settings>) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...updates } }));
  };

  const addMedication = (med: Medication) => {
    setState((s) => ({ 
      ...s, 
      medications: [...s.medications, med],
      recentlyAddedMed: med
    }));
  };

  const updateMedication = (med: Medication) => {
    setState((s) => ({
      ...s,
      medications: s.medications.map((m) => (m.id === med.id ? med : m)),
    }));
  };

  const removeMedication = (id: string) => {
    setState((s) => ({
      ...s,
      medications: s.medications.filter((m) => m.id !== id),
    }));
  };

  const markTaken = (date: string, medId: string, period: string, taken: boolean) => {
    setState((s) => {
      const dayHistory = s.history[date] || {};
      return {
        ...s,
        history: {
          ...s.history,
          [date]: {
            ...dayHistory,
            [`${medId}_${period}`]: taken,
          },
        },
      };
    });
  };

  const addCaregiver = (cg: Caregiver) => {
    setState((s) => ({ ...s, caregivers: [...s.caregivers, cg] }));
  };

  const removeCaregiver = (id: string) => {
    setState((s) => ({
      ...s,
      caregivers: s.caregivers.filter((c) => c.id !== id),
    }));
  };

  const addPatient = (pt: Patient) => {
    setState((s) => ({ ...s, patients: [...s.patients, pt], activePatientId: s.activePatientId || pt.id }));
  };

  const removePatient = (id: string) => {
    setState((s) => {
      const updatedPatients = s.patients.filter((p) => p.id !== id);
      const newActive = s.activePatientId === id ? (updatedPatients[0]?.id || null) : s.activePatientId;
      return {
        ...s,
        patients: updatedPatients,
        activePatientId: newActive
      };
    });
  };

  const setActivePatient = (id: string | null) => {
    setState((s) => ({ ...s, activePatientId: id }));
  };

  const navigate = (screen: ScreenType) => {
    setState((s) => ({ ...s, currentScreen: screen }));
    window.scrollTo(0, 0);
  };

  const triggerDelayedNotification = (med: Medication, period: string) => {
    setTimeout(() => {
      setState((s) => ({
        ...s,
        activePopup: { id: Date.now().toString(), med, period },
      }));
    }, 5000);
  };

  const closePopup = () => {
    setState((s) => ({ ...s, activePopup: null }));
  };

  const clearRecentlyAddedMed = () => {
    setState((s) => ({ ...s, recentlyAddedMed: null }));
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        updateUser,
        updateSettings,
        addMedication,
        updateMedication,
        removeMedication,
        markTaken,
        addCaregiver,
        removeCaregiver,
        addPatient,
        removePatient,
        setActivePatient,
        navigate,
        triggerDelayedNotification,
        closePopup,
        clearRecentlyAddedMed,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
