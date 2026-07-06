import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Header } from '../components/Header';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { User, Users } from 'lucide-react';

export const OnboardingWho: React.FC = () => {
  const { updateUser, updateSettings, navigate } = useApp();

  const handleSelect = (forSelf: boolean) => {
    if (forSelf) {
      updateUser({ forSelf });
      updateSettings({ appMode: 'self' });
      navigate('OnboardingName');
    } else {
      updateUser({ forSelf: false, onboarded: true });
      updateSettings({ appMode: 'caregiver' });
      navigate('AddCaregiver');
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-transparent relative h-full">
      <Header />
      <main className="flex-1 flex flex-col px-6 py-4 overflow-y-auto">
        <h1 className="text-[2em] font-bold text-blue-950 mb-8 leading-tight">
          Who are you using Carepill for?
        </h1>

        <div className="flex flex-col gap-6">
          <Card 
            interactive 
            onClick={() => handleSelect(true)}
            className="flex items-center gap-6 p-8"
          >
            <div className="bg-blue-100 p-4 rounded-full text-blue-600 shadow-sm">
              <User className="w-10 h-10" />
            </div>
            <span className="text-[1.5em] font-semibold text-blue-950">For myself</span>
          </Card>

          <Card 
            interactive 
            onClick={() => handleSelect(false)}
            className="flex items-center gap-6 p-8"
          >
            <div className="bg-orange-100 p-4 rounded-full text-orange-500 shadow-sm">
              <Users className="w-10 h-10" />
            </div>
            <span className="text-[1.5em] font-semibold text-blue-950">For someone else</span>
          </Card>
        </div>
      </main>
    </div>
  );
};

export const OnboardingName: React.FC = () => {
  const { user, updateUser, navigate } = useApp();
  const [name, setName] = useState(user.name);
  const [age, setAge] = useState(user.age);

  const handleContinue = () => {
    if (name.trim()) {
      updateUser({ name: name.trim(), age, onboarded: true });
      navigate('AddMedName');
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-transparent relative h-full">
      <Header onBack={() => navigate('OnboardingWho')} />
      <main className="flex-1 flex flex-col px-6 py-4 overflow-y-auto">
        <div className="flex-1 flex flex-col gap-8">
          <div>
            <label htmlFor="name-input" className="block text-[1.5em] font-bold text-blue-950 mb-4 leading-tight">
              What's {user.forSelf ? 'your' : 'their'} name?
            </label>
            <input
              id="name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-16 px-6 text-[1.25em] font-medium rounded-2xl border-2 border-blue-100 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none transition-all bg-white"
              placeholder="e.g. John"
            />
          </div>

          <div>
            <label htmlFor="age-input" className="block text-[1.5em] font-bold text-blue-950 mb-4 leading-tight">
              How old are {user.forSelf ? 'you' : 'they'}? <span className="text-blue-900/30 font-normal text-[0.8em]">(optional)</span>
            </label>
            <input
              id="age-input"
              type="number"
              inputMode="numeric"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full h-16 px-6 text-[1.25em] font-medium rounded-2xl border-2 border-blue-100 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none transition-all bg-white"
              placeholder="e.g. 65"
            />
          </div>
        </div>

        <div className="py-6 mt-auto">
          <Button 
            fullWidth 
            size="large" 
            onClick={handleContinue}
            disabled={!name.trim()}
          >
            Continue
          </Button>
        </div>
      </main>
    </div>
  );
};
