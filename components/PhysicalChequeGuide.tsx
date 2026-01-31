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
  BookOpen
} from 'lucide-react';
import Header from './Header';
import AIAssistant from './AIAssistant';

interface PhysicalChequeGuideProps {
  language: string;
  setLanguage: (lang: string) => void;
  onBack: () => void;
}

interface GuideStep {
  id: string;
  name: string;
  x: number; // percentage from left
  y: number; // percentage from top
  width: number; // percentage
  height: number; // percentage
  instruction: Record<string, string>;
  voice: Record<string, string>;
}

const guideSteps: GuideStep[] = [
  {
    id: "date",
    name: "Date",
    x: 71.5, y: 15.3, width: 18.2, height: 3.6,
    instruction: {
      en: "Enter today's date in DD MM YYYY format.",
      te: "ఈరోజు తేదీని DD MM YYYY ఫార్మాట్‌లో రాయండి.",
      hi: "आज की तारीख DD MM YYYY प्रारूप में लिखें।"
    },
    voice: {
      en: "Write today's date in the boxes at the top right.",
      te: "కుడి వైపు ఎగువన ఉన్న బాక్స్‌లలో ఈరోజు తేదీని రాయండి.",
      hi: "ऊपरी दाएं कोने के बॉक्स में आज की तारीख लिखें।"
    }
  },
  {
    id: "acc_no",
    name: "Account Number",
    x: 22.8, y: 24.8, width: 30, height: 2.8,
    instruction: {
      en: "Enter your 11-digit account number.",
      te: "మీ 11 అంకెల ఖాతా సంఖ్యను రాయండి.",
      hi: "अपना 11 अंकों का खाता नंबर लिखें।"
    },
    voice: {
      en: "Write your account number in the designated boxes.",
      te: "కేటాయించిన బాక్స్‌లలో మీ ఖాతా సంఖ్యను రాయండి.",
      hi: "निर्धारित बॉक्स में अपना खाता नंबर लिखें।"
    }
  },
  {
    id: "name",
    name: "Full Name",
    x: 22.8, y: 27, width: 66.5, height: 2.8,
    instruction: {
      en: "Enter your name in capital letters.",
      te: "మీ పేరును పెద్ద అక్షరాలలో రాయండి.",
      hi: "अपना नाम बड़े अक्षरों में लिखें।"
    },
    voice: {
      en: "Write your full name in the row provided.",
      te: "అందించిన వరుసలో మీ పూర్తి పేరు రాయండి.",
      hi: "दी गई पंक्ति में अपना पूरा नाम लिखें।"
    }
  },
  {
    id: "leaves",
    name: "Leaves Count",
    x: 34.2, y: 33.1, width: 23.5, height: 2.8,
    instruction: {
      en: "Select 25, 50, or 100 leaves.",
      te: "25, 50, లేదా 100 ఆకులు ఎంచుకోండి.",
      hi: "25, 50 या 100 पन्ने चुनें।"
    },
    voice: {
      en: "Tick the number of cheque leaves you want.",
      te: "మీకు కావలసిన చెక్ ఆకుల సంఖ్యను టిక్ చేయండి.",
      hi: "जितने चेक पन्ने चाहिए उस पर टिक करें।"
    }
  },
  {
    id: "signature",
    name: "Signature",
    x: 10.8, y: 59.5, width: 25, height: 7.2,
    instruction: {
      en: "Sign inside this box.",
      te: "ఈ బాక్స్‌లో సంతకం చేయండి.",
      hi: "इस बॉक्स के अंदर हस्ताक्षर करें।"
    },
    voice: {
      en: "Finally, sign clearly in the first signature box.",
      te: "చివరగా, మొదటి సంతకం బాక్స్‌లో సంతకం చేయండి.",
      hi: "अंत में, पहले हस्ताक्षर बॉक्स में हस्ताक्षर करें।"
    }
  }
];

const PhysicalChequeGuide: React.FC<PhysicalChequeGuideProps> = ({ language, setLanguage, onBack }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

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
          <div className="relative bg-white shadow-2xl border border-slate-400" style={{ width: 'min(90vw, 800px)', aspectRatio: '1 / 1.414' }}>
             {/* Mock Cheque Form Template */}
             <div className="absolute inset-0 p-[5%] font-serif text-black pointer-events-none">
                <div className="flex items-center gap-2 mb-10 border-b-2 border-black pb-2">
                  <BookOpen className="w-8 h-8"/>
                  <span className="font-black text-xl uppercase tracking-tighter">Cheque Book Request</span>
                </div>
                <div className="absolute w-[20%] border-b border-black" style={{ top: '18.9%', right: '9.3%' }}><span className="text-[9px] font-bold absolute -top-4">DATE:</span></div>
                <div className="absolute w-[30%] border-b border-black" style={{ top: '27.6%', left: '22.8%' }}><span className="text-[9px] font-bold absolute -top-4">ACC NO:</span></div>
                <div className="absolute w-[66.5%] border-b border-black" style={{ top: '29.8%', left: '22.8%' }}><span className="text-[9px] font-bold absolute -top-4">NAME:</span></div>
                <div className="absolute w-[23.5%] border-b border-black" style={{ top: '35.9%', left: '34.2%' }}><span className="text-[9px] font-bold absolute -top-4">LEAVES:</span></div>
                <div className="absolute w-[25%] h-[7%] border-2 border-black/30 border-dashed" style={{ top: '60%', left: '10.8%' }}><span className="text-[8px] font-bold absolute -top-4">SIGNATURE</span></div>
             </div>
             {!isCompleted && (
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none z-30" preserveAspectRatio="none">
                <mask id="chequeMask">
                  <rect x="0" y="0" width="100" height="100" fill="white" />
                  <rect x={currentField.x} y={currentField.y} width={currentField.width} height={currentField.height} fill="black" rx="0.5" />
                </mask>
                <rect x="0" y="0" width="100" height="100" fill="rgba(0,0,0,0.5)" mask="url(#chequeMask)" />
                <rect x={currentField.x} y={currentField.y} width={currentField.width} height={currentField.height} fill="none" stroke="#fbbf24" strokeWidth="0.8" rx="0.5" className="animate-pulse" />
              </svg>
            )}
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
                <div className="p-6 bg-slate-50 border-l-4 border-yellow-500 font-bold text-xl">{currentField.instruction[language] || currentField.instruction.en}</div>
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

export default PhysicalChequeGuide;