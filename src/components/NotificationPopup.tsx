import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../AppContext';
import { Pill, Check, Clock } from 'lucide-react';
import { format } from 'date-fns';

export const NotificationPopup: React.FC = () => {
  const { activePopup, closePopup, markTaken, settings } = useApp();
  const [snoozedMessage, setSnoozedMessage] = useState(false);

  if (!activePopup) return null;

  const handleTaken = () => {
    markTaken(format(new Date(), 'yyyy-MM-dd'), activePopup.med.id, activePopup.period, true);
    closePopup();
  };

  const handleSnooze = () => {
    setSnoozedMessage(true);
    setTimeout(() => {
      setSnoozedMessage(false);
      closePopup();
    }, 2500);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={settings.reduceMotion ? { opacity: 0 } : { opacity: 0, y: -50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={settings.reduceMotion ? { opacity: 0 } : { opacity: 0, y: -20, scale: 0.9 }}
        transition={{ type: 'spring', bounce: 0.5 }}
        className="absolute top-6 left-4 right-4 z-[100] bg-white rounded-[2rem] p-5 shadow-[0_20px_40px_-15px_rgba(59,130,246,0.3)] border-2 border-blue-100 flex flex-col gap-4 overflow-hidden"
      >
        {snoozedMessage ? (
          <div className="py-4 text-center">
            <Clock className="w-10 h-10 text-orange-500 mx-auto mb-3" />
            <h4 className="text-[1.2em] font-bold text-blue-950">Snoozed!</h4>
            <p className="text-blue-900/60 font-medium mt-1">We'll remind you in 10 minutes.</p>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                <Pill className="w-6 h-6" />
              </div>
              <div className="flex-1 pt-1">
                <h4 className="text-[1.2em] font-bold text-blue-950 leading-tight">Time for your pill!</h4>
                <p className="text-blue-900/60 font-medium text-[0.9em] mt-1">
                  Take {activePopup.med.dose} {activePopup.med.name} ({activePopup.period})
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={handleSnooze}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-blue-900 bg-blue-50 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
              >
                <Clock className="w-5 h-5" />
                Snooze
              </button>
              <button 
                onClick={handleTaken}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Taken
              </button>
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

