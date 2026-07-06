import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { UserPlus, Heart, Trash2, Phone, CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import { useTranslation } from '../i18n';
import { motion, AnimatePresence } from 'motion/react';

export const CaregiversScreen: React.FC = () => {
  const { settings, caregivers, patients, activePatientId, removeCaregiver, removePatient, setActivePatient, navigate } = useApp();
  const t = useTranslation(settings.language);
  const [personToRemove, setPersonToRemove] = useState<{ id: string, name: string } | null>(null);

  const isCaregiverMode = settings.appMode === 'caregiver';
  const displayList = isCaregiverMode ? patients : caregivers;

  return (
    <div className="flex-1 flex flex-col bg-transparent relative h-full">
      <Header title={isCaregiverMode ? t('caregivers.title') : t('mycaregivers.title')} />
      <main className="flex-1 flex flex-col px-4 pb-32 overflow-y-auto z-10 relative">
        <p className="text-[1.1em] text-blue-800/80 mb-6 leading-relaxed font-bold">
          {isCaregiverMode ? t('caregivers.desc') : t('mycaregivers.desc')}
        </p>

        {isCaregiverMode ? (
          <Card 
            interactive 
            className="flex flex-col items-center text-center p-8 mb-8 bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200"
            onClick={() => navigate('AddCaregiver')}
          >
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-orange-500 shadow-sm mb-4">
              <UserPlus className="w-8 h-8" />
            </div>
            <h3 className="text-[1.5em] font-extrabold text-orange-900 mb-2">
              Add a Patient
            </h3>
            <p className="text-orange-800/70 font-medium mb-6">
              Connect via QR code or ID to start managing their care.
            </p>
            <Button size="large" className="w-full bg-orange-500 hover:bg-orange-600 shadow-md">
              Add New Patient
            </Button>
          </Card>
        ) : (
          <Button size="large" className="w-full gap-3 mb-8" onClick={() => navigate('AddCaregiver')}>
            <UserPlus className="w-6 h-6" />
            {t('mycaregivers.add')}
          </Button>
        )}

        {displayList.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-blue-900/30">
            <Heart className="w-16 h-16 mb-4 text-blue-200" />
            <p className="text-[1.1em]">{isCaregiverMode ? t('caregivers.empty') : t('mycaregivers.empty')}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <h3 className="font-bold text-blue-950 text-[1.25em]">{isCaregiverMode ? t('caregivers.lovedOnes') : t('mycaregivers.lovedOnes')}</h3>
            {displayList.map(person => (
              <Card key={person.id} className={`flex flex-col p-5 gap-4 transition-all ${isCaregiverMode && activePatientId === person.id ? 'ring-4 ring-orange-400' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex-1" onClick={() => { 
                    if (isCaregiverMode) {
                      if (activePatientId === person.id) {
                        navigate('Dashboard');
                      } else {
                        setActivePatient(person.id);
                      }
                    }
                  }}>
                    <h4 className="font-bold text-blue-950 text-[1.3em]">{person.name}</h4>
                    <p className="text-blue-900/60 font-medium mt-1">{person.contact || 'No contact provided'}</p>
                    {isCaregiverMode && activePatientId === person.id && (
                      <span className="inline-block mt-2 px-2 py-1 bg-orange-100 text-orange-700 text-xs font-bold rounded-lg uppercase tracking-wider">Currently Viewing</span>
                    )}
                  </div>
                  {person.contact && (
                    <div className="flex items-center gap-2">
                      <a href={`tel:${person.contact}`} className="w-12 h-12 bg-green-100 text-green-700 rounded-full flex items-center justify-center hover:bg-green-200 transition-colors">
                        <Phone className="w-6 h-6 fill-green-700" />
                      </a>
                    </div>
                  )}
                </div>
                
                {isCaregiverMode && (
                  <div className="bg-blue-50 rounded-2xl p-4 flex items-center gap-3" onClick={() => {
                    if (activePatientId === person.id) {
                      navigate('Dashboard');
                    } else {
                      setActivePatient(person.id);
                    }
                  }}>
                    {person.name.length % 2 === 0 ? (
                      <>
                        <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                        <span className="text-blue-950 font-bold">{t('caregivers.allTaken')}</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-6 h-6 text-orange-500 flex-shrink-0" />
                        <span className="text-orange-700 font-bold">{t('caregivers.missed')}</span>
                      </>
                    )}
                  </div>
                )}

                <div className="flex justify-end pt-2 border-t-2 border-blue-50/50">
                  {isCaregiverMode && activePatientId !== person.id && (
                    <Button 
                      variant="ghost" 
                      className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 font-bold px-3 py-1 h-auto text-sm mr-auto"
                      onClick={() => setActivePatient(person.id)}
                    >
                      Select Profile
                    </Button>
                  )}
                  {isCaregiverMode && activePatientId === person.id && (
                    <button 
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2 h-auto text-[0.95em] mr-auto rounded-xl shadow-sm transition-colors flex items-center gap-2"
                      onClick={() => navigate('Dashboard')}
                    >
                      View Dashboard
                    </button>
                  )}
                  <Button 
                    variant="ghost" 
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 font-bold px-2 py-1 h-auto text-sm"
                    onClick={() => {
                      setPersonToRemove({ id: person.id, name: person.name });
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> {t('caregivers.remove')}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
      <BottomNav />

      <AnimatePresence>
        {personToRemove && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPersonToRemove(null)}
              className="absolute inset-0 bg-blue-950/40 z-40 backdrop-blur-sm"
            />
            <div className="absolute inset-0 flex items-center justify-center p-6 z-50 pointer-events-none">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl pointer-events-auto"
              >
                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-center text-blue-950 mb-2">Remove Profile?</h2>
                <p className="text-center text-blue-900/60 font-medium mb-8">
                  Are you sure you want to remove <span className="font-bold text-blue-900">{personToRemove.name}</span>? This action cannot be undone.
                </p>
                <div className="flex flex-col gap-3">
                  <Button 
                    className="w-full bg-red-500 hover:bg-red-600 font-bold"
                    onClick={() => {
                      if (isCaregiverMode) {
                        removePatient(personToRemove.id);
                      } else {
                        removeCaregiver(personToRemove.id);
                      }
                      setPersonToRemove(null);
                    }}
                  >
                    Yes, Remove
                  </Button>
                  <Button 
                    variant="ghost"
                    className="w-full text-blue-900 font-bold hover:bg-blue-50"
                    onClick={() => setPersonToRemove(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
