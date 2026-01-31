
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CreditCard, BookOpen, UserCheck, Landmark, Volume2, VolumeX } from 'lucide-react';
import Header from './Header';
import AIAssistant from './AIAssistant';
import { Page, FillingMode } from '../types';

interface BankServiceSelectionProps {
  language: string;
  setLanguage: (lang: string) => void;
  fillingMode: FillingMode | null;
  onBack: () => void;
  onSelectService: (serviceId: string) => void;
  onNavigate: (page: Page) => void;
}

const translations: Record<string, any> = {
  en: {
    title: "Select Bank Service",
    instruction: "Tap on a service to start form filling.",
    tagline: "Smart Bank Form Assistant",
    services: [
      { id: 'account', name: 'Account Opening', desc: 'Open a new savings or current account.', voice: 'Choose account opening to open a new savings or current account.' },
      { id: 'atm', name: 'ATM / Debit Card Services', desc: 'Apply for or block your debit cards.', voice: 'Select ATM and Debit card services to apply for or manage your cards.' },
      { id: 'cheque', name: 'Cheque Book Request', desc: 'Request a new cheque book easily.', voice: 'Tap here to request a new cheque book for your account.' },
      { id: 'kyc', name: 'KYC Update', desc: 'Update your documents and information.', voice: 'Choose KYC update to refresh your personal records with the bank.' }
    ]
  },
  te: {
    title: "బ్యాంక్ సేవను ఎంచుకోండి",
    instruction: "ఫారమ్ నింపడం ప్రారంభించడానికి ఒక సేవపై నొక్కండి.",
    tagline: "స్మార్ట్ బ్యాంక్ ఫారమ్ అసిస్టెంట్",
    services: [
      { id: 'account', name: 'ఖాతా తెరవడం', desc: 'కొత్త పొదుపు లేదా కరెంట్ ఖాతాను తెరవండి.', voice: 'కొత్త సేవింగ్స్ లేదా కరెంట్ ఖాతాను తెరవడానికి ఖాతా తెరవడం ఎంచుకోండి.' },
      { id: 'atm', name: 'ATM / డెబిట్ కార్డ్ సేవలు', desc: 'మీ డెబిట్ కార్డ్‌ల కోసం దరఖాస్తు చేసుకోండి.', voice: 'మీ కార్డులను నిర్వహించడానికి ATM మరియు డెబిట్ కార్డ్ సేవలను ఎంచుకోండి.' },
      { id: 'cheque', name: 'చెక్ బుక్ అభ్యర్థన', desc: 'కొత్త చెక్ బుక్ కోసం అభ్యర్థించండి.', voice: 'మీ ఖాతా కోసం కొత్త చెక్ బుక్ అభ్యర్థించడానికి ఇక్కడ నొక్కండి.' },
      { id: 'kyc', name: 'KYC అప్‌డేట్', desc: 'మీ పత్రాలు మరియు సమాచారాన్ని నవీకరించండి.', voice: 'బ్యాంకులో మీ రికార్డులను అప్‌డేట్ చేయడానికి KYC అప్‌డేట్‌ను ఎంచుకోండి.' }
    ]
  },
  hi: {
    title: "बैंक सेवा चुनें",
    instruction: "फॉर्म भरना शुरू करने के लिए किसी सेवा पर टैप करें।",
    tagline: "स्मार्ट बैंक फॉर्म असिस्टेंट",
    services: [
      { id: 'account', name: 'खाता खोलना', desc: 'नया बचत या चालू खाता खोलें।', voice: 'नया बचत या चालू खाता खोलने के लिए खाता खोलना चुनें।' },
      { id: 'atm', name: 'ATM / डेबिट कार्ड सेवाएं', desc: 'अपने डेबिट कार्ड के लिए आवेदन करें।', voice: 'अपने कार्ड प्रबंधित करने के लिए ATM और डेबिट कार्ड सेवाएं चुनें।' },
      { id: 'cheque', name: 'चेक बुक अनुरोध', desc: 'नई चेक बुक के लिए अनुरोध करें।', voice: 'अपने खाते के लिए नई चेक बुक का अनुरोध करने के लिए यहाँ टैप करें।' },
      { id: 'kyc', name: 'KYC अपडेट', desc: 'अपने दस्तावेज़ और जानकारी अपडेट करें।', voice: 'बैंक के साथ अपने रिकॉर्ड अपडेट करने के लिए KYC अपडेट चुनें।' }
    ]
  }
};

const BankServiceSelection: React.FC<BankServiceSelectionProps> = ({ language, setLanguage, fillingMode, onBack, onSelectService, onNavigate }) => {
  const t = translations[language] || translations.en;
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const particles = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      size: Math.random() * 20 + 5,
      left: Math.random() * 100 + '%',
      bottom: Math.random() * 100 + '%',
      delay: Math.random() * 3 + 's',
      duration: Math.random() * 15 + 10 + 's'
    }));
  }, []);

  const stopSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, []);

  const handleSpeak = useCallback((text: string, id: string) => {
    if (speakingId === id) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const voiceMap: Record<string, string> = { en: 'en-US', te: 'te-IN', hi: 'hi-IN' };
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceMap[language] || 'en-US';
    utterance.rate = 0.9;
    utterance.onstart = () => setSpeakingId(id);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    window.speechSynthesis.speak(utterance);
  }, [language, speakingId, stopSpeech]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleSpeak(t.title + ". " + t.instruction, 'heading');
    }, 800);
    return () => {
      stopSpeech();
      clearTimeout(timer);
    };
  }, []); 

  const handleNavigation = (serviceId: string) => {
    stopSpeech();
    onSelectService(serviceId);
  };

  const handleBack = () => {
    stopSpeech();
    onBack();
  };

  const getIcon = (id: string) => {
    switch (id) {
      case 'account': return <Landmark className="w-8 h-8" />;
      case 'atm': return <CreditCard className="w-8 h-8" />;
      case 'cheque': return <BookOpen className="w-8 h-8" />;
      case 'kyc': return <UserCheck className="w-8 h-8" />;
      default: return <Landmark className="w-8 h-8" />;
    }
  };

  return (
    <div className="min-h-screen welcome-bg flex flex-col pt-20 overflow-y-auto relative">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle opacity-[0.05]"
          style={{
            width: p.size,
            height: p.size,
            left: p.left,
            bottom: p.bottom,
            animation: `particleFloat ${p.duration} infinite linear`,
            animationDelay: p.delay
          }}
        />
      ))}
      <Header onBack={handleBack} currentLanguage={language} setLanguage={setLanguage} />
      <main className="flex-1 flex flex-col items-center px-6 py-8 max-w-6xl mx-auto w-full relative z-10">
        <div className="text-center mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center justify-center gap-4 mb-4">
            <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight shimmer-text">
              {t.title}
            </h1>
            <button 
              onClick={() => handleSpeak(t.title + ". " + t.instruction, 'heading')}
              className={`p-3 rounded-2xl transition-all active:scale-90 flex items-center justify-center hover:scale-110 shadow-lg ${
                speakingId === 'heading' 
                ? 'bg-red-500 text-white shadow-red-200 animate-pulse' 
                : 'bg-blue-600 text-white shadow-blue-200'
              }`}
            >
              {speakingId === 'heading' ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            </button>
          </div>
          <p className="text-lg text-slate-500 font-semibold">{t.instruction}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-12">
          {t.services.map((service: any, index: number) => (
            <div 
              key={service.id}
              className="group relative flex items-stretch animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <button 
                onClick={() => handleNavigation(service.id)}
                className="flex-1 p-6 md:p-8 bg-white/90 backdrop-blur-xl border-2 border-slate-100 rounded-[32px] text-left flex items-center gap-6 transition-all hover:border-blue-500 hover:shadow-[0_24px_48px_-12px_rgba(59,130,246,0.15)] hover:-translate-y-1 active:scale-[0.99]"
              >
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  {getIcon(service.id)}
                </div>
                <div className="flex-1 pr-12">
                  <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-1 leading-tight">{service.name}</h3>
                  <p className="text-sm md:text-base text-slate-500 font-medium leading-snug">{service.desc}</p>
                </div>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleSpeak(service.voice, service.id);
                }}
                className={`absolute top-6 right-6 p-3 rounded-xl transition-all active:scale-90 hover:scale-110 z-20 ${
                  speakingId === service.id 
                  ? 'bg-red-500 text-white shadow-lg shadow-red-200' 
                  : 'bg-slate-100 text-slate-500 hover:bg-blue-50 hover:text-blue-600'
                }`}
              >
                {speakingId === service.id ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
            </div>
          ))}
        </div>
      </main>
      <footer className="pb-8 text-center opacity-40 select-none">
        <p className="text-[10px] md:text-xs tracking-[1em] font-black text-slate-900 uppercase">
          {t.tagline}
        </p>
      </footer>
      <AIAssistant language={language} />
    </div>
  );
};

export default BankServiceSelection;
