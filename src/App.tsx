/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './AppContext';
import { SplashScreen } from './screens/SplashScreen';
import { OnboardingWho, OnboardingName } from './screens/Onboarding';
import { Dashboard } from './screens/Dashboard';
import { AddMedicationFlow } from './screens/AddMedicationFlow';
import { CalendarScreen } from './screens/CalendarScreen';
import { CaregiversScreen } from './screens/CaregiversScreen';
import { AddCaregiverScreen } from './screens/AddCaregiverScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { AnimatePresence, motion } from 'motion/react';
import { NotificationPopup } from './components/NotificationPopup';
import { BackgroundElements } from './components/BackgroundElements';

const AppRouter = () => {
  const { currentScreen, settings } = useApp();

  let fontScaleClass = 'text-[16px]'; // base font size
  if (settings.fontSize === 'large') fontScaleClass = 'text-[18px]';
  if (settings.fontSize === 'extralarge') fontScaleClass = 'text-[22px]';

  let globalStyles = fontScaleClass;
  if (settings.boldText) globalStyles += ' app-bold-text';
  if (settings.highContrast) globalStyles += ' contrast-125 saturate-150';
  if (settings.darkMode) globalStyles += ' invert hue-rotate-180';

  return (
    <div className="w-full min-h-screen bg-blue-950 flex justify-center items-center sm:p-8">
      <div 
        id="mobile-container"
        className={`w-full max-w-md bg-white h-screen sm:h-[850px] sm:max-h-[90vh] flex flex-col relative overflow-hidden sm:rounded-[3rem] sm:border-8 border-blue-800 shadow-2xl transition-all ${globalStyles}`}
      >
        <BackgroundElements />
        <NotificationPopup />
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={settings.reduceMotion ? { opacity: 1 } : { opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={settings.reduceMotion ? { opacity: 1 } : { opacity: 0, y: -15, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex flex-col w-full h-full"
          >
            {currentScreen === 'Splash' && <SplashScreen />}
            {currentScreen === 'OnboardingWho' && <OnboardingWho />}
            {currentScreen === 'OnboardingName' && <OnboardingName />}
            {currentScreen === 'Dashboard' && <Dashboard />}
            {currentScreen.startsWith('AddMed') && <AddMedicationFlow />}
            {currentScreen === 'Calendar' && <CalendarScreen />}
            {currentScreen === 'Caregivers' && <CaregiversScreen />}
            {currentScreen === 'AddCaregiver' && <AddCaregiverScreen />}
            {currentScreen === 'Settings' && <SettingsScreen />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

