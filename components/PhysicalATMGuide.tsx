import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  Maximize, 
  HelpCircle,
  Check,
  ChevronDown,
  CreditCard
} from 'lucide-react';
import Header from './Header';
import AIAssistant from './AIAssistant';

interface PhysicalATMGuideProps {
  language: string;
  setLanguage: (lang: string) => void;
  onBack: () => void;
}

interface GuideStep {
  id: string;
  name: string;
  type?: 'text' | 'select' | 'checkbox';
  options?: string[];
  x: number; // percentage from left
  y: number; // percentage from top
  width: number; // percentage
  height: number; // percentage
  instruction: Record<string, string>;
  voice: Record<string, string>;
}

const guideSteps: GuideStep[] = [
  {
    id: "acc_no",
    name: "Account Number",
    x: 18.5, y: 14.5, width: 30, height: 3,
    instruction: {
      en: "Enter your 11-digit bank account number.",
      te: "మీ 11 అంకెల ఖాతా సంఖ్యను నమోదు చేయండి.",
      hi: "अपना 11 अंकों का बैंक खाता नंबर लिखें।"
    },
    voice: {
      en: "Write your eleven digit account number in the top boxes.",
      te: "పై బాక్స్‌లలో మీ 11 అంకెల ఖాతా సంఖ్యను రాయండి.",
      hi: "ऊपर के बॉक्स में अपना 11 अंकों का खाता नंबर लिखें।"
    }
  },
  {
    id: "branch",
    name: "Branch Name",
    x: 55.5, y: 14.5, width: 38, height: 3,
    instruction: {
      en: "Enter branch name.",
      te: "బ్రాంచ్ పేరు రాయండి.",
      hi: "शाखा का नाम लिखें।"
    },
    voice: {
      en: "Write your home branch name next to the account number.",
      te: "ఖాతా సంఖ్య పక్కన బ్రాంచ్ పేరు రాయండి.",
      hi: "खाता नंबर के बगल में अपनी शाखा का नाम लिखें।"
    }
  },
  {
    id: "name",
    name: "Cardholder Name",
    x: 18.5, y: 19.5, width: 75, height: 3,
    instruction: {
      en: "Enter Full Name.",
      te: "పూర్తి పేరు రాయండి.",
      hi: "अपना पूरा नाम लिखें।"
    },
    voice: {
      en: "Write your full name in CAPITAL LETTERS in the first long row.",
      te: "మొదటి పొడవైన వరుసలో మీ పూర్తి పేరును పెద్ద అక్షరాలలో రాయండి.",
      hi: "पहली लंबी पंक्ति में अपना पूरा नाम बड़े अक्षरों में लिखें।"
    }
  },
  {
    id: "dob",
    name: "Date of Birth",
    x: 18.5, y: 24.5, width: 30, height: 3,
    instruction: {
      en: "Enter DOB (DD MM YYYY).",
      te: "పుట్టిన తేదీ రాయండి (DD MM YYYY).",
      hi: "जन्म तिथि लिखें (DD MM YYYY)।"
    },
    voice: {
      en: "Provide your birth date clearly using day, month, and year.",
      te: "పుట్టిన తేదీని రోజు, నెల మరియు సంవత్సరం ఉపయోగించి స్పష్టంగా రాయండి.",
      hi: "दिन, महीने और वर्ष का उपयोग करके अपनी जन्म तिथि स्पष्ट रूप से लिखें।"
    }
  },
  {
    id: "address",
    name: "Current Address",
    x: 18.5, y: 34, width: 75, height: 10,
    instruction: {
      en: "Enter House No, Street, Landmark and City.",
      te: "ఇంటి నంబర్, వీధి, గుర్తు మరియు నగరం రాయండి.",
      hi: "घर का नंबर, गली, लैंडमार्क और शहर लिखें।"
    },
    voice: {
      en: "Write your complete address including landmark and city in the address section.",
      te: "చిరునామా విభాగంలో గుర్తు మరియు నగరంతో సహా మీ పూర్తి చిరునామాను రాయండి.",
      hi: "पता अनुभाग में लैंडमार्क और शहर सहित अपना पूरा पता लिखें।"
    }
  },
  {
    id: "mobile",
    name: "Mobile No",
    x: 55.5, y: 56.5, width: 38, height: 3,
    instruction: {
      en: "Enter 10-digit mobile number.",
      te: "10 అంకెల మొబైల్ సంఖ్య రాయండి.",
      hi: "10 अंकों का मोबाइल नंबर लिखें।"
    },
    voice: {
      en: "Enter your mobile number for card tracking alerts.",
      te: "కార్డ్ ట్రాకింగ్ అలర్ట్‌ల కోసం మీ మొబైల్ నంబర్ రాయండి.",
      hi: "कार्ड ट्रैकिंग अलर्ट के लिए अपना मोबाइल नंबर लिखें।"
    }
  },
  {
    id: "card_type",
    name: "Card Type",
    type: 'select',
    options: ["Visa", "RuPay", "MasterCard"],
    x: 18.5, y: 65.5, width: 35, height: 3,
    instruction: {
      en: "Select Card Type.",
      te: "కార్డ్ రకాన్ని ఎంచుకోండి.",
      hi: "कार्ड का प्रकार चुनें।"
    },
    voice: {
      en: "Choose which type of card you want: Visa, RuPay, or MasterCard.",
      te: "మీకు ఏ రకమైన కార్డ్ కావాలో ఎంచుకోండి: Visa, RuPay, లేదా MasterCard.",
      hi: "चुनें कि आपको किस प्रकार का कार्ड चाहिए: वीज़ा, रूपे, या मास्टरकार्ड।"
    }
  },
  {
    id: "delivery",
    name: "Delivery Location",
    type: 'select',
    options: ["Home", "Branch"],
    x: 18.5, y: 72, width: 35, height: 3,
    instruction: {
      en: "Where to deliver?",
      te: "ఎక్కడ డెలివరీ చేయాలి?",
      hi: "कहाँ वितरित किया जाए?"
    },
    voice: {
      en: "Choose if you want the card delivered to your home or to the branch.",
      te: "కార్డ్ మీ ఇంటికి లేదా బ్రాంచ్‌కు డెలివరీ చేయాలా అని ఎంచుకోండి.",
      hi: "चुनें कि आप कार्ड अपने घर पर चाहते हैं या शाखा में।"
    }
  }
];

const PhysicalATMGuide: React.FC<PhysicalATMGuideProps> = ({ language, setLanguage, onBack }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const stopVoice = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const playVoice = useCallback(() => {
    if (isSpeaking) { stopVoice(); return; }
    const step = guideSteps[currentStep];
    const voiceMap: Record<string, string> = { en: 'en-US', te: 'te-IN', hi: 'hi-IN' };
    const utterance = new SpeechSynthesisUtterance(step.voice[language] || step.voice.en);
    utterance.lang = voiceMap[language] || 'en-US';
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [currentStep, language, isSpeaking, stopVoice]);

  const currentField = guideSteps[currentStep];

  return (
    <div className="fixed inset-0 flex flex-col bg-slate-100 animate-in fade-in z-[60]">
      <Header onBack={onBack} currentLanguage={language} setLanguage={setLanguage} />
      <main className="flex-1 flex flex-col lg:flex-row pt-20 overflow-hidden">
        <div className="flex-1 bg-slate-300 relative flex items-center justify-center p-8">
          <div className="relative bg-white shadow-2xl border border-slate-400 overflow-hidden" style={{ width: 'min(90vw, 800px)', aspectRatio: '1 / 1.414', transform: `scale(${zoom})` }}>
            {/* ATM Form Template */}
            <div className="absolute inset-0 p-[5%] font-serif text-black pointer-events-none">
              <div className="flex items-center gap-2 mb-8 border-b-2 border-black pb-2">
                <CreditCard className="w-8 h-8"/>
                <span className="font-black text-xl uppercase">ATM / Debit Card Request</span>
              </div>
              <div className="absolute w-[30%] border-b border-black" style={{ top: '17%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">ACCOUNT NO:</span></div>
              <div className="absolute w-[38%] border-b border-black" style={{ top: '17%', left: '55.5%' }}><span className="text-[9px] font-bold absolute -top-4">BRANCH:</span></div>
              <div className="absolute w-[75%] border-b border-black" style={{ top: '22%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">1. NAME:</span></div>
              <div className="absolute w-[30%] border-b border-black" style={{ top: '27%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">2. DOB:</span></div>
              <div className="absolute w-[75%] border-b border-black" style={{ top: '36.5%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">3. ADDRESS:</span></div>
              <div className="absolute w-[75%] border-b border-black" style={{ top: '40.5%', left: '18.5%' }}></div>
              <div className="absolute w-[75%] border-b border-black" style={{ top: '44.5%', left: '18.5%' }}></div>
              <div className="absolute w-[38%] border-b border-black" style={{ top: '59%', left: '55.5%' }}><span className="text-[9px] font-bold absolute -top-4">4. MOBILE:</span></div>
              <div className="absolute w-[35%] border-b border-black" style={{ top: '68%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">5. CARD TYPE:</span></div>
              <div className="absolute w-[35%] border-b border-black" style={{ top: '74.5%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">6. DELIVERY:</span></div>
            </div>
            {!isCompleted && (
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none z-30" preserveAspectRatio="none">
                <mask id="atmMask">
                  <rect x="0" y="0" width="100" height="100" fill="white" />
                  <rect x={currentField.x} y={currentField.y} width={currentField.width} height={currentField.height} fill="black" rx="0.5" />
                </mask>
                <rect x="0" y="0" width="100" height="100" fill="rgba(0,0,0,0.5)" mask="url(#atmMask)" />
                <rect x={currentField.x} y={currentField.y} width={currentField.width} height={currentField.height} fill="none" stroke="#fbbf24" strokeWidth="0.8" rx="0.5" className="animate-pulse" />
              </svg>
            )}
          </div>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-slate-900/90 p-3 rounded-full text-white">
            <button onClick={() => setZoom(z => Math.max(0.6, z - 0.2))}><ZoomOut/></button>
            <span className="w-12 text-center text-xs">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(3, z + 0.2))}><ZoomIn/></button>
          </div>
        </div>
        <div className="w-full lg:w-[480px] bg-white flex flex-col">
          <div className="p-10 flex-1 overflow-y-auto">
            {isCompleted ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <CheckCircle2 className="w-16 h-16 text-green-500 mb-6" />
                <h2 className="text-3xl font-black mb-4">Request Ready</h2>
                <button onClick={() => { setIsCompleted(false); setCurrentStep(0); }} className="px-10 py-5 bg-slate-900 text-white rounded-full">Restart</button>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-10">
                  <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold">{currentStep+1}</div>
                  <button onClick={playVoice} className="w-14 h-14 bg-slate-900 text-white rounded-full flex items-center justify-center"><Volume2/></button>
                </div>
                <h2 className="text-3xl font-black mb-8">{currentField.name}</h2>
                <div className="p-6 bg-slate-50 border-l-4 border-yellow-500"><p className="text-xl font-bold">{currentField.instruction[language] || currentField.instruction.en}</p></div>
              </div>
            )}
          </div>
          <div className="p-10 border-t flex gap-4">
             <button onClick={() => setCurrentStep(prev => prev - 1)} className="p-5 border rounded-2xl" disabled={currentStep === 0}><ChevronLeft/></button>
             <button onClick={() => { stopVoice(); if(currentStep === guideSteps.length-1) setIsCompleted(true); else setCurrentStep(prev => prev + 1); }} className="flex-1 bg-slate-900 text-white rounded-2xl font-bold uppercase tracking-widest">{currentStep === guideSteps.length-1 ? 'Finish' : 'Next'}</button>
          </div>
        </div>
      </main>
      <AIAssistant language={language} />
    </div>
  );
};

export default PhysicalATMGuide;