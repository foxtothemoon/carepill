import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { QrCode, KeyRound, Camera, User, CheckCircle, Mail } from 'lucide-react';
import { Card } from '../components/Card';
import { useTranslation } from '../i18n';

export const AddCaregiverScreen: React.FC = () => {
  const { settings, navigate, addCaregiver, addPatient } = useApp();
  const t = useTranslation(settings.language);
  const [cgId, setCgId] = useState('');
  const [cgName, setCgName] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [addedPerson, setAddedPerson] = useState<any>(null);

  const isCaregiverMode = settings.appMode === 'caregiver';

  const handleScanSimulate = () => {
    const mockPerson = {
        id: Date.now().toString(),
        name: isCaregiverMode ? 'Sarah Connor' : 'John Doe',
        contact: '081-999-9999',
        email: isCaregiverMode ? 'sarah.c@example.com' : 'john.d@example.com'
    };
    if (isCaregiverMode) {
      addPatient(mockPerson);
    } else {
      addCaregiver(mockPerson);
    }
    setAddedPerson(mockPerson);
    setIsSuccess(true);
  };

  const handleAdd = () => {
    if (cgId.trim()) {
      const newPerson = {
        id: Date.now().toString(),
        name: isCaregiverMode ? (cgName.trim() || 'New Patient') : (cgName.trim() || 'New Caregiver'),
        contact: cgId.trim()
      };

      
      if (isCaregiverMode) {
        addPatient(newPerson);
      } else {
        addCaregiver(newPerson);
      }
      
      setAddedPerson(newPerson);
      setIsSuccess(true);
    }
  };

  if (isSuccess && addedPerson) {
    return (
      <div className="flex-1 flex flex-col bg-transparent relative h-full">
        <main className="flex-1 flex flex-col px-6 py-4 overflow-y-auto items-center justify-center text-center pb-32">
          <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-12 h-12" />
          </div>
          <h1 className="text-[2em] font-bold text-blue-950 mb-2 leading-tight">
            Successfully Added!
          </h1>
          <p className="text-lg text-blue-800/70 font-medium mb-8">
            You've added a new {isCaregiverMode ? 'patient' : 'caregiver'}.
          </p>

          <Card className="w-full flex flex-col gap-4 p-6 border-blue-100 bg-white shadow-sm text-left mb-8">
             <div className="flex items-center gap-4 border-b border-blue-50 pb-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-blue-900/50">Name</p>
                  <p className="text-[1.25em] font-bold text-blue-950 break-words">{addedPerson.name}</p>
                </div>
             </div>
             <div className="flex items-center gap-4 border-b border-blue-50 pb-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                  <KeyRound className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-blue-900/50">Contact ID / Phone</p>
                  <p className="text-[1.25em] font-bold text-blue-950 break-words">{addedPerson.contact}</p>
                </div>
             </div>
             {addedPerson.email && (
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-blue-900/50">Email</p>
                    <p className="text-[1.25em] font-bold text-blue-950 break-all">{addedPerson.email}</p>
                  </div>
                </div>
             )}
          </Card>

          <Button fullWidth size="large" onClick={() => navigate('Caregivers')}>
            Done
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-transparent relative h-full">
      <Header onBack={() => navigate('Caregivers')} />
      <main className="flex-1 flex flex-col px-6 py-4 overflow-y-auto z-10 relative pb-32">
        <h1 className="text-[2em] font-bold text-blue-950 mb-4 leading-tight">
          {isCaregiverMode ? 'Add a Patient' : t('add.mycaregiver.title')}
        </h1>
        <p className="text-[1.1em] text-blue-800/80 mb-8 leading-relaxed font-bold">
          {isCaregiverMode ? 'Connect with someone you are taking care of to monitor their medications.' : t('add.mycaregiver.desc')}
        </p>

        <div className="flex-1 flex flex-col gap-6">
          <Card className="flex flex-col gap-4 p-6 border-blue-100 bg-blue-50/50">
            <h3 className="font-bold text-blue-950 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-blue-600" />
              {t('add.caregiver.scan')}
            </h3>
            <p className="text-blue-800/80 text-[0.95em] font-medium">
              {isCaregiverMode ? t('add.caregiver.scanDesc') : t('add.mycaregiver.scanDesc')}
            </p>
            <Button variant="secondary" className="mt-2 font-bold gap-2 flex items-center justify-center" onClick={handleScanSimulate}>
              <Camera className="w-5 h-5" />
              {t('add.caregiver.camera')}
            </Button>
          </Card>

          <div className="flex items-center gap-4 py-2">
            <div className="flex-1 h-0.5 bg-blue-100 rounded"></div>
            <span className="font-bold text-blue-900/40 text-sm uppercase">{t('add.caregiver.manual')}</span>
            <div className="flex-1 h-0.5 bg-blue-100 rounded"></div>
          </div>

          <div className="flex flex-col gap-6">
            <div>
              <label className="block text-[1.25em] font-bold text-blue-950 mb-3 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-900/40" />
                {isCaregiverMode ? t('add.caregiver.name') || 'Name' : 'Name'}
              </label>
              <input
                type="text"
                value={cgName}
                onChange={(e) => setCgName(e.target.value)}
                className="w-full h-16 px-6 text-[1.1em] font-bold rounded-2xl border-2 border-blue-100 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none transition-all bg-white shadow-inner"
                placeholder="e.g. Grandma Sarah"
              />
            </div>
            
            <div>
              <label className="block text-[1.25em] font-bold text-blue-950 mb-3 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-blue-900/40" />
                {isCaregiverMode ? 'Patient ID' : t('add.mycaregiver.id')}
              </label>
              <input
                type="text"
                value={cgId}
                onChange={(e) => setCgId(e.target.value)}
                className="w-full h-16 px-6 text-[1.1em] font-bold rounded-2xl border-2 border-blue-100 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none transition-all bg-white shadow-inner"
                placeholder={isCaregiverMode ? "e.g. PT-12345" : "e.g. CG-12345"}
              />
            </div>
          </div>
        </div>

        <div className="py-6 mt-8">
          <Button 
            fullWidth 
            size="large" 
            onClick={handleAdd}
            disabled={!cgId.trim()}
          >
            {t('add.caregiver.connect')}
          </Button>
        </div>
      </main>
    </div>
  );
};

