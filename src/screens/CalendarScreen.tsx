import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';
import { Card } from '../components/Card';
import { format, subDays, eachDayOfInterval, startOfMonth, endOfMonth, isSameDay } from 'date-fns';
import { CheckCircle, XCircle, Pill } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from '../i18n';

export const CalendarScreen: React.FC = () => {
  const { settings, history, medications, patients, activePatientId } = useApp();
  const t = useTranslation(settings.language);
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const start = startOfMonth(today);
  const end = endOfMonth(today);
  const days = eachDayOfInterval({ start, end });

  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const selectedHistory = history[selectedDateStr] || {};
  const isSelectedFuture = selectedDate > today && !isSameDay(selectedDate, today);

  const isCaregiverMode = settings.appMode === 'caregiver';
  
  const filteredMedications = medications.filter(med => {
    if (isCaregiverMode) {
      return med.patientId === activePatientId;
    } else {
      return !med.patientId;
    }
  });

  const currentPatient = isCaregiverMode ? patients.find(p => p.id === activePatientId) : null;
  const headerTitle = isCaregiverMode && currentPatient ? `${currentPatient.name}'s ${t('nav.calendar')}` : t('nav.calendar');

  // For a simple view, we just render a grid
  return (
    <div className="flex-1 flex flex-col bg-transparent relative h-full">
      <Header title={headerTitle} />
      <main className="flex-1 flex flex-col px-4 pb-32 overflow-y-auto">
        {isCaregiverMode && !currentPatient && (
          <p className="text-orange-600 font-bold mb-4 px-2">Please select a patient from the Caregivers tab.</p>
        )}
        <h2 className="text-[1.5em] font-bold text-blue-950 mb-6">{format(today, 'MMMM yyyy')}</h2>
        
        <div className="grid grid-cols-7 gap-2 mb-6">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <div key={i} className="text-center font-bold text-blue-900/30">{d}</div>
          ))}
          {days.map(day => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayHistory = history[dateStr] || {};
            
            // Determine status for the day based on history and medications
            // If there's at least one taken, we mark it green for simplicity, 
            // or we could check if ALL required periods are taken.
            // For older adults, simple encouragement is better: if they took anything, show green.
            
            // Filter day history to only include meds for this patient
            const patientDayHistory = Object.keys(dayHistory).reduce((acc, key) => {
              const medId = key.split('_')[0];
              const med = filteredMedications.find(m => m.id === medId);
              if (med) acc[key] = dayHistory[key];
              return acc;
            }, {} as Record<string, boolean>);
            
            const takenCount = Object.values(patientDayHistory).filter(Boolean).length;
            const hasMeds = filteredMedications.length > 0;
            const isFuture = day > today && !isSameDay(day, today);
            
            let statusClass = 'bg-white border border-blue-100';
            if (!isFuture && hasMeds) {
              if (takenCount > 0) {
                statusClass = 'bg-green-100 border border-green-400 text-green-800 font-bold';
              } else if (day < today) {
                statusClass = 'bg-red-50 border border-red-200 text-red-800';
              }
            }
            if (isSameDay(day, today)) {
              statusClass += ' ring-2 ring-blue-300 ring-offset-1';
            }
            if (isSameDay(day, selectedDate)) {
              statusClass += ' ring-2 ring-orange-400 ring-offset-2 shadow-md bg-orange-50/50';
            }

            return (
              <button 
                key={dateStr} 
                onClick={() => setSelectedDate(day)}
                className={`aspect-square rounded-full flex items-center justify-center text-[1.1em] transition-all duration-200 ${statusClass} m-0.5`}
                style={{ gridColumnStart: day.getDate() === 1 ? day.getDay() + 1 : 'auto' }}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>

        <Card className="p-5 mt-4">
          <h3 className="font-bold text-blue-950 mb-4 text-[1.2em]">
            {isSameDay(selectedDate, today) ? t('calendar.today') : format(selectedDate, 'MMM d, yyyy')}
          </h3>
          
          {isSelectedFuture ? (
            <p className="text-blue-900/50 font-medium text-center py-4">{t('calendar.noLogs')}</p>
          ) : filteredMedications.length === 0 ? (
            <p className="text-blue-900/50 font-medium text-center py-4">{t('calendar.noMeds')}</p>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredMedications.map(med => {
                const totalRequired = med.periods.length;
                const takenCount = med.periods.filter(p => selectedHistory[`${med.id}_${p}`]).length;
                const allTaken = takenCount === totalRequired;
                const anyTaken = takenCount > 0;
                
                return (
                  <div key={med.id} className="flex items-center gap-4 bg-blue-50 p-4 rounded-2xl">
                    <div className={`p-3 rounded-full flex-shrink-0 ${allTaken ? 'bg-green-100 text-green-600' : (anyTaken ? 'bg-orange-100 text-orange-500' : 'bg-red-100 text-red-500')}`}>
                      <Pill className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-blue-950">{med.name}</h4>
                      <p className="text-sm font-medium text-blue-900/60">
                        {takenCount} of {totalRequired} taken
                      </p>
                    </div>
                    <div>
                      {allTaken ? (
                        <CheckCircle className="text-green-500 w-6 h-6" />
                      ) : (
                        <XCircle className="text-red-400 w-6 h-6" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </main>
      <BottomNav />
    </div>
  );
};
