import React from 'react';
import { useApp } from '../AppContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';
import { Card } from '../components/Card';
import { Bell, Eye, Volume2, Type, Smartphone } from 'lucide-react';
import { useTranslation } from '../i18n';

export const SettingsScreen: React.FC = () => {
  const { settings, updateSettings, navigate, patients } = useApp();
  const t = useTranslation(settings.language);

  const Toggle = ({ 
    checked, 
    onChange, 
    label 
  }: { 
    checked: boolean; 
    onChange: (c: boolean) => void;
    label: string;
  }) => (
    <button 
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`w-16 h-10 rounded-full p-1 transition-colors ${checked ? 'bg-blue-600' : 'bg-blue-200'}`}
    >
      <div className={`w-8 h-8 rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-0'} shadow-sm`} />
    </button>
  );

  return (
    <div className="flex-1 flex flex-col bg-transparent relative h-full">
      <Header title={t('settings.title')} />
      <main className="flex-1 flex flex-col px-4 pb-32 overflow-y-auto z-10 relative space-y-6">
        
        <section>
          <h2 className="text-[1.25em] font-bold text-blue-950 mb-4 px-2 flex items-center gap-2">
            <Smartphone className="w-6 h-6 text-orange-500" /> Mode
          </h2>
          <Card className="flex flex-col gap-6 p-5">
            <div>
              <span className="text-[1.1em] font-bold text-blue-950 block mb-4">{t('settings.appRole')}</span>
              <div className="flex gap-2 bg-blue-50 p-2 rounded-2xl">
                <button
                  onClick={() => updateSettings({ appMode: 'self' })}
                  className={`flex-1 py-3 px-2 rounded-xl font-bold transition-colors flex flex-col items-center justify-center gap-1 ${
                    settings.appMode === 'self' 
                      ? 'bg-white text-blue-700 shadow-sm border-2 border-blue-400' 
                      : 'text-blue-800/80 border-2 border-transparent hover:bg-blue-100'
                  }`}
                >
                  <span>{t('settings.caretaker')}</span>
                  <span className="text-xs font-normal opacity-80">{t('settings.trackSelf')}</span>
                </button>
                <button
                  onClick={() => {
                    updateSettings({ appMode: 'caregiver' });
                    if (patients.length > 0) {
                      navigate('Caregivers');
                    } else {
                      navigate('AddCaregiver');
                    }
                  }}
                  className={`flex-1 py-3 px-2 rounded-xl font-bold transition-colors flex flex-col items-center justify-center gap-1 ${
                    settings.appMode === 'caregiver' 
                      ? 'bg-white text-orange-600 shadow-sm border-2 border-orange-400' 
                      : 'text-blue-800/80 border-2 border-transparent hover:bg-blue-100'
                  }`}
                >
                  <span>{t('settings.caregiver')}</span>
                  <span className="text-xs font-normal opacity-80">{t('settings.trackOthers')}</span>
                </button>
              </div>
            </div>
          </Card>
        </section>

        <section>
          <h2 className="text-[1.25em] font-bold text-blue-950 mb-4 px-2 flex items-center gap-2">
            <Bell className="w-6 h-6 text-blue-600" /> {t('settings.notifications')}
          </h2>
          <Card className="flex flex-col gap-6 p-5">
            <div className="flex items-center justify-between">
              <span className="text-[1.1em] font-bold text-blue-950">{t('settings.reminders')}</span>
              <Toggle checked={settings.notifications} onChange={(v) => updateSettings({ notifications: v })} label="Reminders" />
            </div>
            {settings.notifications && (
              <div className="flex items-center justify-between border-t-2 border-blue-50/50 pt-6">
                <span className="text-[1.1em] font-bold text-blue-950">{t('settings.haptic')}</span>
                <Toggle checked={settings.haptic} onChange={(v) => updateSettings({ haptic: v })} label="Haptic feedback" />
              </div>
            )}
          </Card>
        </section>

        <section>
          <h2 className="text-[1.25em] font-bold text-blue-950 mb-4 px-2 flex items-center gap-2">
            <Eye className="w-6 h-6 text-blue-500" /> {t('settings.visual')}
          </h2>
          <Card className="flex flex-col gap-6 p-5">
            <div>
              <span className="text-[1.1em] font-bold text-blue-950 block mb-4">{t('settings.textSize')}</span>
              <div className="flex gap-2 bg-blue-50 p-2 rounded-2xl">
                {(['normal', 'large', 'extralarge'] as const).map(size => (
                  <button
                    key={size}
                    onClick={() => updateSettings({ fontSize: size })}
                    className={`flex-1 py-3 px-2 rounded-xl font-bold transition-colors ${
                      settings.fontSize === size 
                        ? 'bg-white text-blue-700 shadow-sm border-2 border-blue-400' 
                        : 'text-blue-800/80 border-2 border-transparent hover:bg-blue-100'
                    }`}
                  >
                    {size === 'normal' && 'Normal'}
                    {size === 'large' && 'Large'}
                    {size === 'extralarge' && 'Extra Large'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t-2 border-blue-50/50 pt-6">
              <span className="text-[1.1em] font-bold text-blue-950 flex items-center gap-2">
                {t('settings.highContrast')}
              </span>
              <Toggle checked={settings.highContrast} onChange={(v) => updateSettings({ highContrast: v })} label="High Contrast" />
            </div>

            <div className="flex items-center justify-between border-t-2 border-blue-50/50 pt-6">
              <span className="text-[1.1em] font-bold text-blue-950 flex items-center gap-2">
                {t('settings.darkMode')}
              </span>
              <Toggle checked={settings.darkMode} onChange={(v) => updateSettings({ darkMode: v })} label="Dark Mode" />
            </div>

            <div className="flex items-center justify-between border-t-2 border-blue-50/50 pt-6">
              <span className="text-[1.1em] font-bold text-blue-950 flex items-center gap-2">
                {t('settings.boldText')}
              </span>
              <Toggle checked={settings.boldText} onChange={(v) => updateSettings({ boldText: v })} label="Bold Text" />
            </div>

            <div className="flex items-center justify-between border-t-2 border-blue-50/50 pt-6">
              <span className="text-[1.1em] font-bold text-blue-950 flex items-center gap-2">
                Reduce Motion
              </span>
              <Toggle checked={settings.reduceMotion} onChange={(v) => updateSettings({ reduceMotion: v })} label="Reduce Motion" />
            </div>
          </Card>
        </section>

        <section>
          <h2 className="text-[1.25em] font-bold text-blue-950 mb-4 px-2 flex items-center gap-2">
            <Volume2 className="w-6 h-6 text-green-500" /> Audio & {t('settings.language')}
          </h2>
          <Card className="flex flex-col gap-6 p-5">
            <div className="flex items-center justify-between">
              <span className="text-[1.1em] font-bold text-blue-950">{t('settings.readAloud')}</span>
              <Toggle checked={settings.readAloud} onChange={(v) => updateSettings({ readAloud: v })} label="Read Aloud" />
            </div>

            <div className="flex items-center justify-between border-t-2 border-blue-50/50 pt-6">
              <span className="text-[1.1em] font-bold text-blue-950 flex items-center gap-2">
                {t('settings.language')}
              </span>
              <div className="flex gap-2 bg-blue-50 p-1 rounded-2xl">
                {(['en', 'fr'] as const).map(lang => (
                  <button
                    key={lang}
                    onClick={() => updateSettings({ language: lang })}
                    className={`py-2 px-4 rounded-xl font-bold transition-colors ${
                      settings.language === lang 
                        ? 'bg-white text-blue-700 shadow-sm border-2 border-blue-400' 
                        : 'text-blue-800/80 border-2 border-transparent hover:bg-blue-100'
                    }`}
                  >
                    {lang === 'en' ? t('settings.english') : t('settings.french')}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </section>

      </main>
      <BottomNav />
    </div>
  );
};
