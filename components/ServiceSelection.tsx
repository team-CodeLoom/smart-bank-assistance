
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FileText, Smartphone, Volume2, VolumeX } from 'lucide-react';
import Header from './Header';
import AIAssistant from './AIAssistant';
import { Page } from '../types';

interface ServiceSelectionProps {
  language: string;
  setLanguage: (lang: string) => void;
  onBack: () => void;
  onNavigate: (page: Page) => void;
}

const translations: Record<string, any> = {
  en: {
    title: "How can we help?",
    instruction: "Please choose how you want to fill your bank form.",
    voicePrompt: "How can I help you. Please choose how you want to fill your bank form. Choose option 1 for physical form filling guide and choose option 2 for digital form filling.",
    physical: "Physical Form Guide",
    physicalDesc: "The app will guide you to fill a printed bank form using your camera.",
    digital: "Digital Form Filling",
    digitalDesc: "Fill your form directly on your phone with our smart assistant.",
    tagline: "Smart Bank Form Assistant"
  },
  te: {
    title: "మేము ఎలా సహాయపడగలము?",
    instruction: "మీ బ్యాంక్ ఫారమ్‌ను ఎలా నింపాలనుకుంటున్నారో ఎంచుకోండి.",
    voicePrompt: "నేను మీకు ఎలా సహాయపడగలను. దయచేసి మీరు మీ బ్యాంక్ ఫారమ్‌ను ఎలా నింపాలనుకుంటున్నారో ఎంచుకోండి. ఫిజికల్ ఫారమ్ ఫిల్లింగ్ గైడ్ కోసం ఆప్షన్ 1 ని ఎంచుకోండి మరియు డిజిటల్ ఫారమ్ ఫిల్లింగ్ కోసం ఆప్షన్ 2 ని ఎంచుకోండి.",
    physical: "భౌతిక ఫారమ్ గైడ్",
    physicalDesc: "ముద్రించిన బ్యాంక్ ఫారమ్‌ను నింపడానికి యాప్ మీకు కెమెరాతో మార్గనిర్దేశం చేస్తుంది.",
    digital: "డిజిటల్ ఫారమ్ నింపడం",
    digitalDesc: "మా స్మార్ట్ అసిస్టెంట్‌తో నేరుగా మీ ఫోన్‌లో ఫారమ్ నింపండి.",
    tagline: "స్మార్ట్ బ్యాంక్ ఫారమ్ అసిస్టెంట్"
  },
  hi: {
    title: "हम कैसे मदद कर सकते हैं?",
    instruction: "कृपया चुनें कि आप अपना बैंक फॉर्म कैसे भरना चाहते हैं।",
    voicePrompt: "मैं आपकी क्या मदद कर सकता हूँ। कृपया चुनें कि आप अपना बैंक फॉर्म कैसे भरना चाहते हैं। फिजिकल फॉर्म फिलिंग गाइड के लिए ऑप्शन 1 चुनें और डिजिटल फॉर्म भरना चुनें डिजिटल फॉर्म भरने के लिए विकल्प 2 चुनें।",
    physical: "भौतिक फॉर्म गाइड",
    physicalDesc: "ऐप आपको कैमरे का उपयोग करके प्रिंटेड बैंक फॉर्म भरने में मार्गदर्शन करेगा।",
    digital: "डिजिटल फॉर्म भरना",
    digitalDesc: "हमारे स्मार्ट असिस्टेंट के साथ सीधे अपने फोन पर फॉर्म भरें।",
    tagline: "स्मार्ट बैंक फॉर्म असिस्टेंट"
  }
};

const ServiceSelection: React.FC<ServiceSelectionProps> = ({ language, setLanguage, onBack, onNavigate }) => {
  const t = translations[language] || translations.en;
  const [isInstructionPlaying, setIsInstructionPlaying] = useState(false);

  const particles = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      size: Math.random() * 25 + 5,
      left: Math.random() * 100 + '%',
      bottom: Math.random() * 100 + '%',
      delay: Math.random() * 5 + 's',
      duration: Math.random() * 10 + 10 + 's'
    }));
  }, []);

  const stopVoiceInstruction = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsInstructionPlaying(false);
  }, []);

  const playVoiceInstruction = useCallback(() => {
    if (isInstructionPlaying) {
      stopVoiceInstruction();
      return;
    }
    window.speechSynthesis.cancel();
    const voiceMap: Record<string, string> = { en: 'en-US', te: 'te-IN', hi: 'hi-IN' };
    const utterance = new SpeechSynthesisUtterance(t.voicePrompt);
    utterance.lang = voiceMap[language] || 'en-US';
    utterance.rate = 0.85;
    utterance.pitch = 1.0;
    utterance.onstart = () => setIsInstructionPlaying(true);
    utterance.onend = () => setIsInstructionPlaying(false);
    utterance.onerror = () => setIsInstructionPlaying(false);
    window.speechSynthesis.speak(utterance);
  }, [language, t.voicePrompt, isInstructionPlaying, stopVoiceInstruction]);

  useEffect(() => {
    const timer = setTimeout(playVoiceInstruction, 600);
    return () => {
      window.speechSynthesis.cancel();
      clearTimeout(timer);
    };
  }, []);

  const handleBack = () => {
    stopVoiceInstruction();
    onBack();
  };

  const handleServiceSelect = (page: Page) => {
    stopVoiceInstruction();
    onNavigate(page);
  };

  return (
    <div className="min-h-screen welcome-bg flex flex-col pt-20 overflow-y-auto">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle opacity-10"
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
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 max-w-5xl mx-auto w-full relative z-10">
        <div className="text-center mb-8 md:mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
          <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight mb-3 shimmer-text">
            {t.title}
          </h1>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <p className="text-lg md:text-xl text-slate-500 font-semibold">{t.instruction}</p>
            <button 
              onClick={playVoiceInstruction}
              className={`p-2.5 rounded-xl transition-all active:scale-90 flex items-center justify-center hover:scale-105 shadow-lg ${
                isInstructionPlaying 
                ? 'bg-red-500 text-white shadow-red-200 animate-pulse' 
                : 'bg-blue-600 text-white shadow-blue-200'
              }`}
              aria-label={isInstructionPlaying ? "Stop instruction" : "Play voice instruction"}
            >
              {isInstructionPlaying ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-8 w-full mb-8">
          <button 
            onClick={() => handleServiceSelect('physical_guide')}
            className="group p-6 md:p-10 bg-white/90 backdrop-blur-2xl border-2 border-slate-100 rounded-[32px] text-center flex flex-col items-center gap-6 transition-all hover:border-blue-500 hover:shadow-[0_24px_48px_-12px_rgba(59,130,246,0.15)] hover:-translate-y-1 active:scale-[0.98] animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100"
          >
            <div className="w-20 h-20 bg-blue-50 rounded-[28px] flex items-center justify-center transition-all group-hover:bg-blue-600 group-hover:rotate-6">
              <FileText className="w-10 h-10 text-blue-600 group-hover:text-white transition-colors" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-3">{t.physical}</h3>
              <p className="text-base text-slate-500 leading-relaxed font-medium">{t.physicalDesc}</p>
            </div>
          </button>
          <button 
            onClick={() => handleServiceSelect('digital_form')}
            className="group p-6 md:p-10 bg-white/90 backdrop-blur-2xl border-2 border-slate-100 rounded-[32px] text-center flex flex-col items-center gap-6 transition-all hover:border-blue-500 hover:shadow-[0_24px_48px_-12px_rgba(59,130,246,0.15)] hover:-translate-y-1 active:scale-[0.98] animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200"
          >
            <div className="w-20 h-20 bg-blue-50 rounded-[28px] flex items-center justify-center transition-all group-hover:bg-blue-600 group-hover:-rotate-6">
              <Smartphone className="w-10 h-10 text-blue-600 group-hover:text-white transition-colors" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-3">{t.digital}</h3>
              <p className="text-base text-slate-500 leading-relaxed font-medium">{t.digitalDesc}</p>
            </div>
          </button>
        </div>
      </main>
      <footer className="pb-8 text-center opacity-40 select-none animate-in fade-in duration-1000 delay-500">
        <p className="text-[10px] md:text-xs tracking-[1em] font-black text-slate-900 uppercase">
          {t.tagline}
        </p>
      </footer>
      <AIAssistant language={language} />
    </div>
  );
};

export default ServiceSelection;
