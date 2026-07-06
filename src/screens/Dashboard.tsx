import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Check, Pill, Plus, Bell, Heart, Sparkles, Phone } from 'lucide-react';
import { Period } from '../types';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from '../i18n';

const PERIOD_ORDER: Period[] = ['Morning', 'Noon', 'Evening', 'Night', 'Before bed'];

export const Dashboard: React.FC = () => {
  const { user, settings, medications, history, patients, activePatientId, markTaken, navigate, recentlyAddedMed, clearRecentlyAddedMed } = useApp();
  const t = useTranslation(settings.language);
  const [successAnim, setSuccessAnim] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);

  // Auto clear the recently added med banner after 5 seconds
  React.useEffect(() => {
    if (recentlyAddedMed) {
      const timer = setTimeout(() => {
        clearRecentlyAddedMed();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [recentlyAddedMed, clearRecentlyAddedMed]);
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayHistory = history[today] || {};

  const quotes = [
    "You're doing great today! 🌟",
    "One step at a time! 🚶‍♂️✨",
    "Health is a daily practice! 🌿",
    "Keep up the good work! 💪😊",
    "Taking care of yourself is productive! 💖",
    "A healthier you is a happier you! 😊✨",
    "Small steps, big results! 🌈"
  ];
  // Stable random quote for the session
  const randomQuote = React.useMemo(() => quotes[Math.floor(Math.random() * quotes.length)], []);

  const handleTaken = (medId: string, period: string, isTaken: boolean) => {
    markTaken(today, medId, period, isTaken);
    if (isTaken) {
      setSuccessAnim(`${medId}_${period}`);
      setTimeout(() => setSuccessAnim(null), 2000);
    }
  };

  const isCaregiverMode = settings.appMode === 'caregiver';
  
  // Filter meds based on mode
  const filteredMedications = medications.filter(med => {
    if (isCaregiverMode) {
      return med.patientId === activePatientId;
    } else {
      return !med.patientId;
    }
  });

  const currentPatient = isCaregiverMode ? patients.find(p => p.id === activePatientId) : null;
  const greetingName = isCaregiverMode ? (currentPatient ? currentPatient.name : 'Caregiver') : user.name;

  // Group medications by period
  const groupedMeds: Record<string, { med: any, taken: boolean }[]> = {};
  PERIOD_ORDER.forEach(p => groupedMeds[p] = []);

  filteredMedications.forEach(med => {
    med.periods.forEach(period => {
      if (!groupedMeds[period]) {
        groupedMeds[period] = [];
      }
      groupedMeds[period].push({
        med,
        taken: !!todayHistory[`${med.id}_${period}`]
      });
    });
  });

  const displayPeriods = Object.keys(groupedMeds).filter(p => groupedMeds[p].length > 0).sort((a, b) => {
    const idxA = PERIOD_ORDER.indexOf(a as Period);
    const idxB = PERIOD_ORDER.indexOf(b as Period);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  const pendingTasks = filteredMedications.reduce((acc, med) => {
    med.periods.forEach(p => {
      if (!todayHistory[`${med.id}_${p}`]) {
        acc.push({ med, period: p });
      }
    });
    return acc;
  }, [] as { med: any; period: string }[]);

  const hasAnyMeds = filteredMedications.length > 0;

  return (
    <div className="flex-1 flex flex-col bg-transparent relative h-full">
      <Header 
        rightAction={
          <button 
            onClick={() => setShowNotifications(true)}
            className="relative w-12 h-12 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-sm border border-blue-100 hover:bg-blue-50 transition-colors"
          >
            <Bell className="w-6 h-6" />
            {pendingTasks.length > 0 && (
              <div className="absolute top-3 right-3 w-3 h-3 bg-orange-500 rounded-full border-2 border-white" />
            )}
          </button>
        }
      />
      <main className="flex-1 flex flex-col px-4 pb-32 overflow-y-auto z-10 relative">
        <div className="mb-6 px-2 mt-2">
          {isCaregiverMode && currentPatient ? (
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                <h1 className="text-[1.3em] font-extrabold text-blue-950 leading-tight tracking-tight flex-1 min-w-0 truncate">
                  Viewing {currentPatient.name}'s history
                </h1>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex items-center gap-4 relative overflow-hidden">
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-50/50 rounded-full blur-2xl" />
                <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center shadow-sm shrink-0">
                  <Heart className="w-6 h-6 text-orange-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-blue-950 text-lg truncate">{currentPatient.name}</h3>
                  <p className="text-blue-900/60 font-medium text-sm truncate">Contact: {currentPatient.contact}</p>
                </div>
                <a 
                  href={`tel:${currentPatient.contact}`} 
                  className="w-12 h-12 shrink-0 bg-green-100 hover:bg-green-200 text-green-700 rounded-xl flex justify-center items-center transition-colors"
                >
                  <Phone className="w-5 h-5" />
                </a>
              </div>
              
              <button 
                onClick={() => navigate('Caregivers')}
                className="bg-blue-600 text-white font-bold px-4 py-3 rounded-xl text-center shadow-sm hover:bg-blue-700 transition-colors w-full"
              >
                Switch Profile
              </button>
            </div>
          ) : (
            <>
              <h1 className="text-[2.2em] font-extrabold text-blue-950 leading-tight tracking-tight">
                Hi {greetingName} 👋
              </h1>
              <div className="mt-4 bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex items-start gap-3 relative overflow-hidden">
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-50/50 rounded-full blur-2xl" />
                <div className="bg-orange-50 rounded-full p-2 shadow-sm shrink-0 border border-orange-100/50">
                  <Heart className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <p className="text-slate-600 font-medium leading-snug">
                    {randomQuote}
                  </p>
                </div>
              </div>
            </>
          )}

          {isCaregiverMode && !currentPatient && (
            <div className="mt-8 bg-orange-50 rounded-2xl p-6 text-center border border-orange-100">
              <h3 className="text-xl font-bold text-orange-700 mb-2">No Profile Selected</h3>
              <p className="text-orange-600 font-medium mb-4">Please select someone you are caring for to view their medications.</p>
              <Button onClick={() => navigate('Caregivers')}>Select Profile</Button>
            </div>
          )}
        </div>

        <AnimatePresence>
          {recentlyAddedMed && (
            <motion.div
              initial={{ opacity: 0, height: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, height: 'auto', scale: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, scale: 0.9, y: -20 }}
              className="mb-8 px-2"
            >
              <div className="bg-white/80 backdrop-blur-xl p-6 rounded-[2rem] shadow-xl shadow-blue-900/5 border-2 border-white relative overflow-hidden flex flex-col items-center text-center">
                {/* Decorative background blobs */}
                <div className="absolute -right-4 -top-4 w-32 h-32 bg-blue-100 rounded-full blur-2xl opacity-60" />
                <div className="absolute -left-4 -bottom-4 w-24 h-24 bg-orange-100 rounded-full blur-xl opacity-60" />
                
                {/* Cute animated icon composition */}
                <motion.div 
                  animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="relative w-20 h-20 mb-4"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-orange-50 rounded-full shadow-inner border-4 border-white flex items-center justify-center">
                    <span className="text-4xl">💊</span>
                  </div>
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute -top-2 -right-2 text-xl"
                  >
                    ✨
                  </motion.div>
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                    className="absolute -bottom-1 -left-2 text-lg"
                  >
                    💖
                  </motion.div>
                </motion.div>

                <h3 className="text-[1.3em] font-extrabold text-blue-950 tracking-tight mb-2">Great job!</h3>
                <p className="text-blue-800/70 font-medium text-[1em] mb-4 text-balance">
                  <strong>{recentlyAddedMed.name}</strong> is all set. You're doing amazing!
                </p>

                <button 
                  onClick={clearRecentlyAddedMed} 
                  className="w-10 h-10 flex items-center justify-center text-blue-900/30 hover:text-blue-900 hover:bg-blue-50 rounded-full transition-colors bg-white shadow-sm border border-blue-50"
                >
                  <Plus className="w-6 h-6 rotate-45" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {hasAnyMeds && (
          <div className="flex items-center justify-between mb-4 mt-8 px-2">
            <h2 className="text-[1.3em] font-extrabold text-blue-950 flex items-center gap-2">
              Today
            </h2>
            <button 
              onClick={() => navigate('Calendar')}
              className="text-blue-600 font-bold bg-blue-50 px-3 py-2 rounded-xl text-sm hover:bg-blue-100 transition-colors flex items-center gap-1"
            >
              History
            </button>
          </div>
        )}

        {!hasAnyMeds ? (
          <div className="flex-1 flex flex-col items-center justify-center px-4 text-center mt-12">
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-48 h-48 mb-8"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-100 to-orange-50 rounded-[3rem] rotate-12 opacity-50" />
              <div className="absolute inset-0 bg-gradient-to-bl from-blue-50 to-white rounded-[3rem] -rotate-6 shadow-xl border-4 border-white flex items-center justify-center">
                <span className="text-[5rem]">🏥</span>
              </div>
              <motion.div 
                animate={{ scale: [1, 1.2, 1], rotate: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-4 -right-4 text-4xl"
              >
                ✨
              </motion.div>
              <motion.div 
                animate={{ scale: [1, 1.1, 1], y: [0, 5, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
                className="absolute bottom-4 -left-6 text-3xl"
              >
                💊
              </motion.div>
            </motion.div>

            {isCaregiverMode ? (
              <>
                <h2 className="text-[1.8em] font-extrabold text-blue-950 mb-3 tracking-tight">No medications</h2>
                <p className="text-[1.1em] text-blue-800/70 mb-10 text-balance font-medium max-w-[260px] mx-auto">
                  {currentPatient ? `${currentPatient.name} hasn't added any medications yet.` : 'Select a patient to view their medications.'}
                </p>
                {!currentPatient && (
                  <Button size="large" onClick={() => navigate('Caregivers')} className="gap-2 shadow-xl shadow-blue-500/20">
                    <Heart className="w-6 h-6" />
                    Select Patient
                  </Button>
                )}
              </>
            ) : (
              <>
                <h2 className="text-[1.8em] font-extrabold text-blue-950 mb-3 tracking-tight">{t('dashboard.noMeds')}</h2>
                <p className="text-[1.1em] text-blue-800/70 mb-10 text-balance font-medium max-w-[260px] mx-auto">{t('dashboard.addFirst')}</p>
                <Button size="large" onClick={() => navigate('AddMedName')} className="gap-2 shadow-xl shadow-blue-500/20">
                  <Plus className="w-6 h-6" />
                  {t('dashboard.addMed')}
                </Button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-8 pb-8">
            {displayPeriods.map(period => {
              const meds = groupedMeds[period];
              if (meds.length === 0) return null;

              const isCustom = period.startsWith('Custom_');

              return (
                <div key={period}>
                  <h2 className="text-[1.25em] font-bold text-blue-900 mb-4 px-2 flex items-center gap-2">
                    {period === 'Morning' && '🌅'}
                    {period === 'Noon' && '☀️'}
                    {period === 'Evening' && '🌆'}
                    {period === 'Night' && '🌙'}
                    {period === 'Before bed' && '🛌'}
                    {isCustom && '🕒'}
                    {/* @ts-ignore */}
                    {isCustom ? 'Custom Time' : t(`period.${period.toLowerCase()}`)}
                  </h2>
                  <div className="flex flex-col gap-4">
                    {meds.map(({ med, taken }) => (
                      <Card key={`${med.id}_${period}`} className="flex flex-col sm:flex-row gap-4 p-5 sm:items-center relative overflow-hidden group border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
                        {taken && <div className="absolute inset-y-0 left-0 w-1.5 bg-emerald-400 rounded-l-2xl" />}
                        <div className="flex-1 flex items-center gap-4 pl-1">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 border shadow-sm ${
                            taken 
                              ? 'bg-gradient-to-b from-emerald-50 to-emerald-100/50 border-emerald-100' 
                              : 'bg-gradient-to-b from-blue-50/50 to-blue-100/50 border-blue-100'
                          }`}>
                            <div className="flex flex-wrap items-center justify-center gap-0.5 px-1 max-w-full">
                              {Array.from({ length: Math.min(med.dose, 4) }).map((_, i) => (
                                <span key={i} className={`${med.dose > 2 ? 'text-lg' : 'text-2xl'} drop-shadow-sm leading-none`}>
                                  {taken ? '✨' : '💊'}
                                </span>
                              ))}
                              {med.dose > 4 && <span className="text-[10px] font-bold text-slate-500 ml-0.5">+{med.dose - 4}</span>}
                            </div>
                          </div>
                          <div>
                            <h3 className="text-[1.25em] font-extrabold text-slate-800 tracking-tight">{med.name}</h3>
                            <p className="text-[0.95em] font-medium text-slate-500 mt-0.5">
                              {med.dose} pill{med.dose > 1 ? 's' : ''} {med.customTimes?.[period] ? `• at ${med.customTimes[period]}` : ''} {med.duration && `• ${med.duration.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}`}
                            </p>
                          </div>
                        </div>
                        
                        {isCaregiverMode ? (
                          <div className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold sm:w-auto w-full ${taken ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-50 text-slate-500 border border-slate-200'}`}>
                            {taken ? (
                              <>
                                <Check className="w-5 h-5" />
                                Taken
                              </>
                            ) : (
                              'Pending'
                            )}
                          </div>
                        ) : (
                          <Button 
                            variant={taken ? 'outline' : 'primary'}
                            className={`sm:w-auto w-full gap-2 relative ${taken ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300' : 'shadow-blue-500/10'}`}
                            onClick={() => handleTaken(med.id, period, !taken)}
                          >
                            <AnimatePresence>
                              {successAnim === `${med.id}_${period}` && (
                                <motion.div
                                  initial={{ y: 0, opacity: 1, scale: 0.5 }}
                                  animate={{ y: -40, opacity: 0, scale: 1.5 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.8, ease: "easeOut" }}
                                  className="absolute top-0 right-1/2 translate-x-1/2 pointer-events-none text-orange-500 z-10"
                                >
                                  <Heart className="w-8 h-8 fill-orange-500" />
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {taken ? (
                              <>
                                <Check className="w-5 h-5 text-green-600" />
                                {t('dashboard.taken')}
                              </>
                            ) : (
                              t('dashboard.markTaken')
                            )}
                          </Button>
                        )}
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <BottomNav />
      
      <AnimatePresence>
        {showNotifications && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setShowNotifications(false)}
              className="absolute inset-0 bg-blue-950/20 z-40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%', opacity: 0.5 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              className="absolute right-0 top-0 bottom-0 w-4/5 max-w-[320px] bg-white z-50 shadow-2xl p-6 flex flex-col rounded-l-[2rem] border-l-4 border-blue-100"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-[1.5em] font-bold text-blue-950">{t('dashboard.pending')}</h2>
                <button 
                  onClick={() => setShowNotifications(false)}
                  className="w-10 h-10 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center"
                >
                  <Plus className="w-6 h-6 rotate-45" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto flex flex-col gap-4">
                {pendingTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center text-blue-900/40">
                    <Check className="w-16 h-16 mb-4 text-green-400" />
                    <p className="font-bold text-[1.2em]">{t('dashboard.allCaughtUp')}</p>
                    <p className="text-sm">{t('dashboard.allCaughtUpDesc')}</p>
                  </div>
                ) : (
                  pendingTasks.map((task, idx) => (
                    <div key={idx} className="bg-orange-50 border border-orange-100 p-4 rounded-2xl flex items-start gap-4">
                      <div className="bg-white p-2 rounded-full text-orange-500 shadow-sm mt-1">
                        <Pill className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-blue-950">{task.med.name}</h4>
                        <p className="text-blue-900/60 font-medium text-sm mt-1">
                          {/* @ts-ignore */}
                          {t(`period.${task.period.toLowerCase()}`)} • {task.med.dose} pill{task.med.dose > 1 ? 's' : ''} {task.med.duration && `• ${task.med.duration.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}`}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
