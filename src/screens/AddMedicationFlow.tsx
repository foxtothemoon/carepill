import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { Header } from '../components/Header';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Period, Medication } from '../types';
import { Camera, Sunrise, Sun, Sunset, Moon, Bed, Pill as PillIcon, Minus, Plus, CheckCircle, X } from 'lucide-react';
import { motion } from 'motion/react';

const PERIODS: { id: Period; icon: React.ElementType; label: string; time: string; colorClass: string; selectedClass: string }[] = [
  { id: 'Morning', icon: Sunrise, label: 'Morning', time: '8:00 AM', colorClass: 'bg-green-100 text-green-600', selectedClass: 'bg-green-500 text-white' },
  { id: 'Noon', icon: Sun, label: 'Noon', time: '12:00 PM', colorClass: 'bg-yellow-100 text-yellow-600', selectedClass: 'bg-yellow-500 text-white' },
  { id: 'Evening', icon: Sunset, label: 'Evening', time: '6:00 PM', colorClass: 'bg-orange-100 text-orange-600', selectedClass: 'bg-orange-500 text-white' },
  { id: 'Night', icon: Moon, label: 'Night', time: '9:00 PM', colorClass: 'bg-indigo-100 text-indigo-600', selectedClass: 'bg-indigo-500 text-white' },
  { id: 'Before bed', icon: Bed, label: 'Before bed', time: '10:00 PM', colorClass: 'bg-purple-100 text-purple-600', selectedClass: 'bg-purple-500 text-white' },
];

export const AddMedicationFlow: React.FC = () => {
  const { currentScreen, navigate, addMedication, triggerDelayedNotification, settings, activePatientId } = useApp();
  
  // Local state for the flow
  const [name, setName] = useState('');
  const [periods, setPeriods] = useState<Period[]>([]);
  const [customTimes, setCustomTimes] = useState<Record<string, string>>({});
  const [customPeriodsList, setCustomPeriodsList] = useState<{ id: string; time: string }[]>([]);
  const [dose, setDose] = useState(1);
  const [duration, setDuration] = useState('ongoing');
  const [isScanning, setIsScanning] = useState(false);

  // Reset when starting flow
  useEffect(() => {
    if (currentScreen === 'AddMedName') {
      setName('');
      setPeriods([]);
      setCustomTimes({});
      setCustomPeriodsList([]);
      setDose(1);
      setDuration('ongoing');
      setIsScanning(false);
    }
    
    if (currentScreen === 'AddMedConfirm') {
      const timer = setTimeout(() => {
        navigate('Dashboard');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentScreen, navigate]);

  const togglePeriod = (p: Period) => {
    setPeriods(prev => 
      prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
    );
  };

  const addCustomPeriod = () => {
    const id = `Custom_${Date.now()}`;
    setCustomPeriodsList([...customPeriodsList, { id, time: '12:00' }]);
    setPeriods([...periods, id]);
    setCustomTimes({ ...customTimes, [id]: '12:00' });
  };

  const removeCustomPeriod = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomPeriodsList(customPeriodsList.filter(cp => cp.id !== id));
    setPeriods(periods.filter(p => p !== id));
    const newCustomTimes = { ...customTimes };
    delete newCustomTimes[id];
    setCustomTimes(newCustomTimes);
  };

  const handleSave = () => {
    const defaultMeds = ['Aspirin 100mg', 'Metformin 500mg', 'Lisinopril 10mg', 'Atorvastatin 20mg', 'Vitamin C 1000mg'];
    const randomMed = defaultMeds[Math.floor(Math.random() * defaultMeds.length)];
    
    const allPeriods: Period[] = ['Morning', 'Noon', 'Evening', 'Night', 'Before bed'];
    // pick 2 random periods
    const p1 = allPeriods[Math.floor(Math.random() * allPeriods.length)];
    let p2 = allPeriods[Math.floor(Math.random() * allPeriods.length)];
    while (p1 === p2) p2 = allPeriods[Math.floor(Math.random() * allPeriods.length)];
    const randomPeriods = [p1, p2];

    const finalName = name.trim() || randomMed;
    const finalPeriods = periods.length > 0 ? periods : randomPeriods;

    const newMed: Medication = {
      id: Date.now().toString(),
      name: finalName,
      periods: finalPeriods,
      customTimes: Object.keys(customTimes).length > 0 ? customTimes : undefined,
      dose,
      duration,
      ...(settings.appMode === 'caregiver' && activePatientId ? { patientId: activePatientId } : {})
    };
    addMedication(newMed);
    if (finalPeriods.length > 0) {
      triggerDelayedNotification(newMed, finalPeriods[0]);
    }
    navigate('AddMedConfirm');
  };

  const simulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setName('Amoxicillin 500mg');
      navigate('AddMedPeriods');
    }, 2500);
  };

  if (currentScreen === 'AddMedName') {
    if (isScanning) {
      return (
        <div className="flex-1 flex flex-col bg-slate-900 relative h-full">
          <Header onBack={() => setIsScanning(false)} className="text-white bg-slate-900 border-none" />
          <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="text-white font-bold text-xl mb-8 z-10">Point at the medicine box QR Code</div>
            
            <div className="relative w-64 h-64 border-4 border-white/30 rounded-3xl z-10 overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full border-4 border-emerald-400 rounded-3xl border-dashed opacity-70 animate-pulse" />
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="absolute left-0 w-full h-1 bg-emerald-400 shadow-[0_0_10px_3px_rgba(52,211,153,0.8)] z-20"
              />
            </div>
            
            <div className="absolute inset-0 bg-black/40 z-0" />
            <div className="mt-12 z-10 text-emerald-400 font-bold flex items-center gap-2 animate-pulse">
              <Camera className="w-5 h-5" /> Scanning...
            </div>
          </main>
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col bg-transparent relative h-full">
        <Header onBack={() => navigate('Dashboard')} />
        <main className="flex-1 flex flex-col px-6 py-4 overflow-y-auto">
          <p className="text-blue-900/50 font-bold mb-4 shrink-0">Step 1 of 3</p>
          <h1 className="text-[2em] font-bold text-blue-950 mb-8 leading-tight shrink-0">
            What's the name of your medicine?
          </h1>

          <div className="flex-1 flex flex-col gap-6">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-16 px-6 text-[1.25em] font-medium rounded-2xl border-2 border-blue-100 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none transition-all bg-white"
              placeholder="e.g. Aspirin"
              autoFocus
            />

            <Button variant="secondary" className="gap-3 h-16 text-[1.1em] border-2 border-blue-100 bg-white" onClick={simulateScan}>
              <Camera className="w-6 h-6" />
              Scan the box
            </Button>
          </div>

          <div className="py-6 mt-auto">
            <Button 
              fullWidth 
              size="large" 
              onClick={() => navigate('AddMedPeriods')}
            >
              Continue
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (currentScreen === 'AddMedPeriods') {
    return (
      <div className="flex-1 flex flex-col bg-transparent relative h-full">
        <Header onBack={() => navigate('AddMedName')} />
        <main className="flex-1 flex flex-col px-6 py-4 overflow-y-auto">
          <p className="text-blue-900/50 font-bold mb-4 shrink-0">Step 2 of 3</p>
          <h1 className="text-[2em] font-bold text-blue-950 mb-6 leading-tight shrink-0">
            When do you take it?
          </h1>

          <div className="flex flex-col gap-4 pb-4 shrink-0">
            {PERIODS.map(p => {
              const Icon = p.icon;
              const selected = periods.includes(p.id);
              const hasCustomTime = customTimes[p.id];
              return (
                <Card 
                  key={p.id}
                  interactive
                  selected={selected}
                  className="flex flex-col gap-0 p-0 overflow-hidden"
                >
                  <div className="flex items-center gap-4 p-5" onClick={() => togglePeriod(p.id)}>
                    <div className={`p-3 rounded-xl ${selected ? p.selectedClass : p.colorClass}`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-[1.25em] font-bold text-blue-950">{p.label}</h3>
                      <p className="text-blue-900/50 font-medium">Around {p.time}</p>
                    </div>
                    {selected && (
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm ${p.selectedClass}`}>
                        <CheckCircle className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}

            {customPeriodsList.map((cp) => {
              return (
                <Card 
                  key={cp.id}
                  className="flex flex-col gap-0 p-0 overflow-hidden border-pink-200 bg-pink-50/30"
                >
                  <div className="flex items-center gap-4 p-5">
                    <div className="p-3 rounded-xl bg-pink-100 text-pink-600">
                      <Moon className="w-8 h-8" />
                    </div>
                    <div className="flex-1 flex justify-between items-center pr-2">
                      <div className="flex-1 flex flex-col items-start">
                        <h3 className="text-[1.25em] font-bold text-pink-950 mb-1">Custom Time</h3>
                        <input 
                          type="time" 
                          value={customTimes[cp.id] || ''}
                          onChange={(e) => setCustomTimes({...customTimes, [cp.id]: e.target.value})}
                          className="bg-white border-2 border-pink-200 rounded-xl px-3 py-1.5 font-bold font-sans text-pink-900 outline-none focus:border-pink-400 w-32"
                          style={{ fontFamily: 'inherit' }}
                        />
                      </div>
                      <button 
                        onClick={(e) => removeCustomPeriod(cp.id, e)}
                        className="p-2 text-red-500 hover:bg-red-100 rounded-full transition-colors ml-4"
                      >
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
            
            <button
              onClick={addCustomPeriod}
              className="mt-2 py-4 px-6 border-2 border-dashed border-blue-200 rounded-2xl flex items-center justify-center gap-2 text-blue-600 font-bold hover:bg-blue-50 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add custom time
            </button>
          </div>

          <div className="py-4 mt-auto shrink-0">
            <Button 
              fullWidth 
              size="large" 
              onClick={() => navigate('AddMedDose')}
            >
              Continue
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (currentScreen === 'AddMedDose') {
    return (
      <div className="flex-1 flex flex-col bg-transparent relative h-full">
        <Header onBack={() => navigate('AddMedPeriods')} />
        <main className="flex-1 flex flex-col px-6 py-4 overflow-y-auto">
          <p className="text-blue-900/50 font-bold mb-4">Step 3 of 3</p>
          <h1 className="text-[2em] font-bold text-blue-950 mb-12 leading-tight">
            How many pills each time?
          </h1>

          <div className="flex-1 flex flex-col items-center justify-center gap-8 mb-12">
            <div className="w-36 h-36 bg-white rounded-full flex flex-wrap content-center items-center justify-center text-blue-500 shadow-xl shadow-blue-900/5 border-4 border-slate-100 gap-1 relative overflow-hidden">
              {Array.from({ length: Math.min(dose, 5) }).map((_, i) => (
                <PillIcon key={i} className={`relative z-10 transition-all ${dose > 1 ? (dose > 3 ? 'w-8 h-8' : 'w-10 h-10') : 'w-16 h-16'}`} />
              ))}
              {dose > 5 && <span className="relative z-10 font-bold text-blue-700 w-full text-center mt-1">+{dose - 5}</span>}
            </div>

            <div className="flex items-center gap-8 bg-white p-4 rounded-[2rem] shadow-sm border-2 border-blue-50/50">
              <Button 
                variant="secondary" 
                size="icon" 
                className="w-16 h-16 rounded-full"
                onClick={() => setDose(Math.max(1, dose - 1))}
                disabled={dose <= 1}
                aria-label="Decrease dose"
              >
                <Minus className="w-8 h-8" />
              </Button>
              
              <div className="w-16 text-center">
                <span className="text-[3em] font-bold text-blue-950 leading-none">{dose}</span>
              </div>

              <Button 
                variant="secondary" 
                size="icon" 
                className="w-16 h-16 rounded-full"
                onClick={() => setDose(dose + 1)}
                aria-label="Increase dose"
              >
                <Plus className="w-8 h-8" />
              </Button>
            </div>
          </div>

          <div className="py-6 mt-auto">
            <Button fullWidth size="large" onClick={() => navigate('AddMedDuration')}>
              Continue
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (currentScreen === 'AddMedDuration') {
    const durationOptions = [
      { id: '1_day', label: '1 day' },
      { id: '3_days', label: '3 days' },
      { id: '1_week', label: '1 week' },
      { id: '1_month', label: '1 month' },
      { id: 'ongoing', label: 'Ongoing (Continuous)' },
    ];

    return (
      <div className="flex-1 flex flex-col bg-transparent relative h-full">
        <Header onBack={() => navigate('AddMedDose')} />
        <main className="flex-1 flex flex-col px-6 py-4 overflow-y-auto">
          <p className="text-blue-900/50 font-bold mb-4 shrink-0">Step 4 of 4</p>
          <h1 className="text-[2em] font-bold text-blue-950 mb-8 leading-tight shrink-0">
            How long will you take this?
          </h1>

          <div className="flex flex-col gap-4 shrink-0">
            {durationOptions.map(opt => {
              const selected = duration === opt.id;
              return (
                <Card 
                  key={opt.id}
                  interactive
                  selected={selected}
                  onClick={() => setDuration(opt.id)}
                  className="flex items-center justify-between p-5"
                >
                  <span className="text-[1.25em] font-bold text-blue-950">{opt.label}</span>
                  {selected && (
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-sm">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          <div className="py-6 mt-auto shrink-0">
            <Button fullWidth size="large" onClick={() => navigate('AddMedSummary')}>
              Review
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (currentScreen === 'AddMedSummary') {
    const displayPeriods = periods.length > 0 ? periods.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(', ') : 'Morning, Evening';
    const displayName = name || 'Amoxicillin 500mg';

    return (
      <div className="flex-1 flex flex-col bg-transparent relative h-full">
        <Header onBack={() => navigate('AddMedDuration')} />
        <main className="flex-1 flex flex-col px-6 py-4 overflow-y-auto">
          <h1 className="text-[2em] font-bold text-blue-950 mb-8 leading-tight shrink-0">
            Let's double-check
          </h1>

          <div className="flex flex-col gap-6 shrink-0">
            <Card className="flex flex-col gap-6 p-6">
              
              <div className="flex justify-between items-start border-b-2 border-blue-50/50 pb-6">
                <div>
                  <p className="text-blue-900/50 font-bold mb-1 flex items-center gap-2"><PillIcon className="w-4 h-4"/> Medicine name</p>
                  <h3 className="text-[1.5em] font-bold text-blue-950">{displayName}</h3>
                </div>
                <button onClick={() => navigate('AddMedName')} className="text-blue-600 font-bold p-2 hover:bg-blue-50 rounded-lg">Edit</button>
              </div>

              <div className="flex justify-between items-start border-b-2 border-blue-50/50 pb-6">
                <div>
                  <p className="text-blue-900/50 font-bold mb-1 flex items-center gap-2"><Sun className="w-4 h-4"/> Times of day</p>
                  <h3 className="text-[1.5em] font-bold text-blue-950">
                    {displayPeriods}
                  </h3>
                </div>
                <button onClick={() => navigate('AddMedPeriods')} className="text-blue-600 font-bold p-2 hover:bg-blue-50 rounded-lg">Edit</button>
              </div>

              <div className="flex justify-between items-start border-b-2 border-blue-50/50 pb-6">
                <div>
                  <p className="text-blue-900/50 font-bold mb-1 flex items-center gap-2"><Plus className="w-4 h-4"/> Number of pills</p>
                  <h3 className="text-[1.5em] font-bold text-blue-950">{dose || 1} pill{(dose || 1) > 1 ? 's' : ''} each time</h3>
                </div>
                <button onClick={() => navigate('AddMedDose')} className="text-blue-600 font-bold p-2 hover:bg-blue-50 rounded-lg">Edit</button>
              </div>

              <div className="flex justify-between items-start">
                <div>
                  <p className="text-blue-900/50 font-bold mb-1 flex items-center gap-2"><Sun className="w-4 h-4"/> Duration</p>
                  <h3 className="text-[1.5em] font-bold text-blue-950">{duration ? duration.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Ongoing'}</h3>
                </div>
                <button onClick={() => navigate('AddMedDuration')} className="text-blue-600 font-bold p-2 hover:bg-blue-50 rounded-lg">Edit</button>
              </div>

            </Card>
          </div>

          <div className="py-6 mt-auto shrink-0">
            <Button fullWidth size="large" onClick={handleSave}>
              Save medicine
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (currentScreen === 'AddMedConfirm') {
    return (
      <div className="flex-1 flex flex-col bg-transparent relative h-full items-center justify-center p-6 text-center">

        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', bounce: 0.5 }}
          className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center text-green-500 mb-8 shadow-sm"
        >
          <CheckCircle className="w-16 h-16" />
        </motion.div>
        
        <h1 className="text-[2.25em] font-bold text-blue-950 mb-4 leading-tight">
          Great job!
        </h1>
        <p className="text-[1.25em] text-blue-800/80 mb-12">
          Your medicine is ready.
        </p>

        <div className="w-full flex flex-col gap-4">
          <Button fullWidth size="large" onClick={() => navigate('Dashboard')}>
            Go to Dashboard
          </Button>
          <Button fullWidth size="large" variant="secondary" className="border-2 border-blue-100 bg-white" onClick={() => navigate('AddMedName')}>
            Add another medicine
          </Button>
        </div>
      </div>
    );
  }

  return null;
};
