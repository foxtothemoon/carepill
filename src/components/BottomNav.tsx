import React from 'react';
import { useApp } from '../AppContext';
import { Home, Calendar, Plus, Heart, Settings as SettingsIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { ScreenType } from '../types';
import { motion } from 'motion/react';
import { useTranslation } from '../i18n';

export const BottomNav: React.FC = () => {
  const { currentScreen, navigate, settings } = useApp();
  const t = useTranslation(settings.language);

  const navItems: { screen: ScreenType; icon: React.ElementType; label: string }[] = [
    { screen: 'Dashboard', icon: Home, label: t('nav.dashboard') },
    { screen: 'Calendar', icon: Calendar, label: t('nav.calendar') },
    ...(settings.appMode === 'self' ? [{ screen: 'AddMedName' as ScreenType, icon: Plus, label: t('nav.add') }] : []),
    { screen: 'Caregivers', icon: Heart, label: t('nav.caregivers') },
    { screen: 'Settings', icon: SettingsIcon, label: t('nav.settings') },
  ];

  return (
    <div className="absolute bottom-6 left-4 right-4 z-50 flex justify-center">
      <nav className={cn(
        "flex justify-between items-center px-4 py-3 rounded-full shadow-[0_15px_40px_-10px_rgba(59,130,246,0.3)] w-full max-w-[340px] transition-colors duration-300 backdrop-blur-2xl",
        settings.highContrast ? "bg-white border-4 border-black" : "bg-white/70 border border-white/80"
      )}>
        {navItems.map((item) => {
          const isActive = currentScreen === item.screen || (item.screen === 'AddMedName' && currentScreen.startsWith('AddMed'));
          const Icon = item.icon;
          
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.screen)}
              className={cn(
                "relative flex items-center justify-center h-14 w-14 rounded-full transition-all duration-400 ease-out outline-none overflow-hidden",
                isActive ? "bg-gradient-to-br from-orange-400 to-orange-500 shadow-lg shadow-orange-500/40" : "bg-transparent hover:bg-blue-50",
                settings.highContrast && isActive && "bg-black text-yellow-300 shadow-none border-4 border-black"
              )}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <div className="flex items-center justify-center z-10">
                <Icon className={cn(
                  "shrink-0 transition-transform duration-300", 
                  isActive ? "w-7 h-7 text-white" : "w-6 h-6 text-blue-700/70",
                  settings.highContrast && isActive && "text-yellow-300",
                  settings.highContrast && !isActive && "text-black stroke-[3]"
                )} />
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
