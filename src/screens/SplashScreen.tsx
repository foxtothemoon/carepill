import React, { useEffect } from 'react';
import { motion, useAnimationControls } from 'motion/react';
import { useApp } from '../AppContext';

export const SplashScreen: React.FC = () => {
  const { navigate, settings, user } = useApp();
  const controlsLeft = useAnimationControls();
  const controlsRight = useAnimationControls();
  const controlsText = useAnimationControls();

  useEffect(() => {
    if (settings.reduceMotion) {
      const timer = setTimeout(() => {
        navigate(user.onboarded ? 'Dashboard' : 'OnboardingWho');
      }, 1500);
      return () => clearTimeout(timer);
    }

    const sequence = async () => {
      // 1. Drop down together
      await Promise.all([
        controlsLeft.start({ y: 0, opacity: 1, transition: { type: 'spring', bounce: 0.4, duration: 0.8 } }),
        controlsRight.start({ y: 0, opacity: 1, transition: { type: 'spring', bounce: 0.4, duration: 0.8 } })
      ]);
      
      // 2. Split apart horizontally wider
      await Promise.all([
        controlsLeft.start({ x: -80, transition: { type: 'spring', bounce: 0.5 } }),
        controlsRight.start({ x: 80, transition: { type: 'spring', bounce: 0.5 } })
      ]);

      // 3. Text springs up in the middle
      await controlsText.start({ opacity: 1, scale: 1, transition: { type: 'spring', bounce: 0.6 } });

      // 4. Wait and navigate
      setTimeout(() => {
        navigate(user.onboarded ? 'Dashboard' : 'OnboardingWho');
      }, 1200);
    };

    sequence();
  }, [navigate, settings.reduceMotion, user.onboarded]);

  const handleSkip = () => {
    navigate(user.onboarded ? 'Dashboard' : 'OnboardingWho');
  };

  return (
    <div 
      className="flex-1 flex flex-col items-center justify-center bg-transparent cursor-pointer"
      onClick={handleSkip}
      aria-label="Splash screen, tap to skip"
    >
      {settings.reduceMotion ? (
        <div className="flex flex-col items-center">
          <div className="w-32 h-16 rounded-full overflow-hidden flex flex-row mb-6">
            <div className="flex-1 bg-blue-500"></div>
            <div className="flex-1 bg-orange-400"></div>
          </div>
          <h1 className="text-4xl font-bold text-blue-950">Carepill</h1>
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center w-full h-64">
          <div className="relative flex items-center justify-center h-16 w-32">
            <motion.div
              initial={{ y: -300, opacity: 0 }}
              animate={controlsLeft}
              className="w-16 h-16 bg-blue-500 rounded-l-full absolute left-0 z-20"
            />
            <motion.div
              initial={{ y: -300, opacity: 0 }}
              animate={controlsRight}
              className="w-16 h-16 bg-orange-400 rounded-r-full absolute right-0 z-20"
            />
            <motion.h1
              initial={{ opacity: 0, scale: 0.5 }}
              animate={controlsText}
              className="absolute text-4xl font-bold text-blue-950 tracking-tight z-10 whitespace-nowrap"
            >
              Carepill
            </motion.h1>
          </div>
        </div>
      )}
    </div>
  );
};
