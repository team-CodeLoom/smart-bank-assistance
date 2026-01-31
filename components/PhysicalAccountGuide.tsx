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
  User,
  Landmark
} from 'lucide-react';
import Header from './Header';
import AIAssistant from './AIAssistant';

interface PhysicalAccountGuideProps {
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
    id: "date",
    name: "Date",
    x: 75, y: 5, width: 20, height: 3,
    instruction: {
      en: "Write today's date in DD MM YYYY format.",
      te: "ఈరోజు తేదీని DD MM YYYY ఫార్మాట్‌లో రాయండి.",
      hi: "आज की तारीख DD MM YYYY प्रारूप में लिखें।"
    },
    voice: {
      en: "Please write today's date in the top right corner.",
      te: "దయచేసి కుడి వైపు ఎగువ మూలలో ఈరోజు తేదీని రాయండి.",
      hi: "कृपया ऊपरी दाएं कोने में आज की तारीख लिखें।"
    }
  },
  {
    id: "photo",
    name: "Passport Photo",
    x: 78, y: 12, width: 17, height: 16,
    instruction: {
      en: "Affix your passport size photograph here.",
      te: "మీ పాస్‌పోర్ట్ సైజు ఫోటోను ఇక్కడ అతికించండి.",
      hi: "अपनी पासपोर्ट आकार की फोटो यहाँ चिपकाएं।"
    },
    voice: {
      en: "Affix your photograph in the square box on the right.",
      te: "కుడి వైపున ఉన్న చదరపు బాక్స్‌లో మీ ఫోటోను అతికించండి.",
      hi: "दाईं ओर वर्गाकार बॉक्स में अपनी फोटो चिपकाएं।"
    }
  },
  {
    id: "name",
    name: "Full Name",
    x: 5, y: 15, width: 70, height: 3,
    instruction: {
      en: "Write your full name in CAPITAL LETTERS.",
      te: "మీ పూర్తి పేరును పెద్ద అక్షరాలలో రాయండి.",
      hi: "अपना पूरा नाम बड़े अक्षरों में लिखें।"
    },
    voice: {
      en: "Write your full name clearly in the first long row.",
      te: "మొదటి పొడవైన వరుసలో మీ పూర్తి పేరును స్పష్టంగా రాయండి.",
      hi: "पहली लंबी पंक्ति में अपना पूरा नाम स्पष्ट रूप से लिखें।"
    }
  },
  {
    id: "guardian",
    name: "Guardian / Father Name",
    x: 5, y: 20, width: 90, height: 3,
    instruction: {
      en: "Enter Father / Husband / Guardian Name.",
      te: "తండ్రి లేదా భర్త లేదా సంరక్షకుని పేరు రాయండి.",
      hi: "पिता / पति / अभिभावक का नाम लिखें।"
    },
    voice: {
      en: "Write the name of your guardian or father in the second row.",
      te: "రెండవ వరుసలో మీ తండ్రి లేదా సంరక్షకుని పేరు రాయండి.",
      hi: "दूसरी पंक्ति में अपने पिता या अभिभावक का नाम लिखें।"
    }
  },
  {
    id: "house_no",
    name: "House No. / Street",
    x: 5, y: 28, width: 90, height: 3,
    instruction: {
      en: "Enter your House No. and Street name.",
      te: "మీ ఇంటి నంబర్ మరియు వీధి పేరు రాయండి.",
      hi: "अपना घर नंबर और गली का नाम लिखें।"
    },
    voice: {
      en: "Start your address by writing the house number and street.",
      te: "ఇంటి నంబర్ మరియు వీధి పేరుతో చిరునామాను ప్రారంభించండి.",
      hi: "घर का नंबर और गली का नाम लिखकर अपना पता शुरू करें।"
    }
  },
  {
    id: "city",
    name: "City / Village / Pincode",
    x: 5, y: 33, width: 90, height: 3,
    instruction: {
      en: "Enter City and your 6-digit Pincode.",
      te: "నగరం మరియు 6 అంకెల పిన్ కోడ్ నమోదు చేయండి.",
      hi: "शहर और अपना 6 अंकों का पिनकोड लिखें।"
    },
    voice: {
      en: "Write your city name followed by the six digit postal pin code.",
      te: "మీ నగరం పేరు మరియు ఆరు అంకెల పిన్ కోడ్ రాయండి.",
      hi: "अपने शहर का नाम और छह अंकों का पिनकोड लिखें।"
    }
  },
  {
    id: "mobile",
    name: "Mobile Number",
    x: 5, y: 41, width: 45, height: 3,
    instruction: {
      en: "Enter your 10-digit mobile number.",
      te: "మీ 10 అంకెల మొబైల్ సంఖ్యను రాయండి.",
      hi: "अपना 10 अंकों का मोबाइल नंबर लिखें।"
    },
    voice: {
      en: "Enter your ten digit mobile number in the highlighted boxes.",
      te: "హైలైట్ చేసిన బాక్స్‌లలో మీ 10 అంకెల మొబైల్ నంబర్ రాయండి.",
      hi: "हाइलाइट किए गए बॉक्स में अपना दस अंकों का मोबाइल नंबर लिखें।"
    }
  },
  {
    id: "sex",
    name: "Sex",
    type: 'select',
    options: ['Male', 'Female', 'Other'],
    x: 55, y: 41, width: 40, height: 3,
    instruction: {
      en: "Select your gender.",
      te: "మీ లింగాన్ని ఎంచుకోండి.",
      hi: "अपना लिंग चुनें।"
    },
    voice: {
      en: "Mark your gender in the space provided.",
      te: "కేటాయించిన స్థలంలో మీ లింగాన్ని గుర్తించండి.",
      hi: "दिए गए स्थान में अपना लिंग अंकित करें।"
    }
  },
  {
    id: "dob",
    name: "Date of Birth",
    x: 5, y: 46, width: 45, height: 3,
    instruction: {
      en: "Enter Date of Birth (DD MM YYYY).",
      te: "పుట్టిన తేదీని రాయండి (DD MM YYYY).",
      hi: "जन्म तिथि लिखें (DD MM YYYY)।"
    },
    voice: {
      en: "Write your birth date accurately in day, month, and year format.",
      te: "పుట్టిన తేదీని రోజు, నెల మరియు సంవత్సరం ఫార్మాట్‌లో ఖచ్చితంగా రాయండి.",
      hi: "अपनी जन्म तिथि दिन, महीने और वर्ष के प्रारूप में सही-सही लिखें।"
    }
  },
  {
    id: "occupation",
    name: "Occupation",
    type: 'select',
    options: ["Salaried", "Business", "Student", "Farmer", "Retired", "Housewife"],
    x: 55, y: 46, width: 40, height: 3,
    instruction: {
      en: "Select your current occupation.",
      te: "మీ ప్రస్తుత వృత్తిని ఎంచుకోండి.",
      hi: "अपना वर्तमान व्यवसाय चुनें।"
    },
    voice: {
      en: "Choose your occupation from the list and write it in the box.",
      te: "జాబితా నుండి మీ వృత్తిని ఎంచుకుని బాక్స్‌లో రాయండి.",
      hi: "सूची से अपना व्यवसाय चुनें और उसे बॉक्स में लिखें।"
    }
  },
  {
    id: "signature",
    name: "Signature",
    x: 65, y: 85, width: 30, height: 10,
    instruction: {
      en: "Sign within this box.",
      te: "ఈ బాక్స్‌లో సంతకం చేయండి.",
      hi: "इस बॉक्स के भीतर हस्ताक्षर करें।"
    },
    voice: {
      en: "Finally, sign your name clearly inside the signature box at the bottom.",
      te: "చివరగా, దిగువన ఉన్న సంతకం బాక్స్‌లో మీ సంతకం చేయండి.",
      hi: "अंत में, नीचे दिए गए हस्ताक्षर बॉक्स में अपना हस्ताक्षर करें।"
    }
  }
];

const PhysicalAccountGuide: React.FC<PhysicalAccountGuideProps> = ({ language, setLanguage, onBack }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isCompleted, setIsCompleted] = useState(false);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const stopVoice = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const playVoice = useCallback(() => {
    if (isSpeaking) { stopVoice(); return; }
    const step = guideSteps[currentStep];
    const voiceText = step.voice[language as keyof typeof step.voice] || step.voice.en;
    const voiceMap: Record<string, string> = { en: 'en-US', te: 'te-IN', hi: 'hi-IN' };
    const utterance = new SpeechSynthesisUtterance(voiceText);
    utterance.lang = voiceMap[language] || 'en-US';
    utterance.rate = 0.9;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [currentStep, language, isSpeaking, stopVoice]);

  const handleNext = () => {
    stopVoice();
    setIsDropdownOpen(false);
    if (currentStep < guideSteps.length - 1) setCurrentStep(prev => prev + 1);
    else setIsCompleted(true);
  };

  const handlePrev = () => {
    stopVoice();
    setIsDropdownOpen(false);
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  const handleSelection = (id: string, value: string) => {
    setSelections(prev => ({ ...prev, [id]: value }));
    setIsDropdownOpen(false);
  };

  const currentField = guideSteps[currentStep];

  return (
    <div className="fixed inset-0 flex flex-col bg-slate-100 animate-in fade-in duration-500 overflow-hidden z-[60]">
      <Header onBack={onBack} currentLanguage={language} setLanguage={setLanguage} />
      <main className="flex-1 flex flex-col lg:flex-row pt-20 overflow-hidden relative">
        <div className="flex-1 bg-slate-300 relative overflow-hidden flex items-center justify-center p-8">
          <div 
            className="relative bg-white shadow-2xl transition-all duration-700 ease-out border border-slate-400 overflow-hidden"
            style={{ width: 'min(90vw, 800px)', aspectRatio: '1 / 1.414', transform: `scale(${zoom})` }}
          >
            {/* Precise Form Template */}
            <div className="absolute inset-0 p-[5%] font-serif pointer-events-none text-black">
                <div className="flex justify-between items-center mb-8 border-b-2 border-black pb-2">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-slate-900 rounded flex items-center justify-center"><User className="text-white w-6 h-6"/></div>
                        <span className="font-black text-lg uppercase">Savings Bank Account</span>
                    </div>
                    <div className="border border-black/20 p-1 flex gap-1 h-8 w-40" style={{ position: 'absolute', top: '5%', right: '5%' }}>
                        {[...Array(8)].map((_, i) => <div key={i} className="flex-1 border-r border-black/10 last:border-0"></div>)}
                    </div>
                </div>

                <div className="absolute" style={{ top: '12%', right: '5%', width: '17%', height: '16%', border: '1px dashed black', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: '8px', opacity: 0.3 }}>Photo Here</div>

                <div className="absolute w-[70%] border-b border-black" style={{ top: '18%', left: '5%' }}>
                    <span className="text-[10px] font-bold absolute -top-4">1. FULL NAME:</span>
                </div>

                <div className="absolute w-[90%] border-b border-black" style={{ top: '23%', left: '5%' }}>
                    <span className="text-[10px] font-bold absolute -top-4">2. FATHER / GUARDIAN NAME:</span>
                </div>

                <div className="absolute w-[90%] border-b border-black" style={{ top: '31%', left: '5%' }}>
                    <span className="text-[10px] font-bold absolute -top-4">3. ADDRESS (H.NO/STREET):</span>
                </div>

                <div className="absolute w-[90%] border-b border-black" style={{ top: '36%', left: '5%' }}>
                    <span className="text-[10px] font-bold absolute -top-4">4. CITY / VILLAGE / PINCODE:</span>
                </div>

                <div className="absolute w-[45%] border-b border-black" style={{ top: '44%', left: '5%' }}>
                    <span className="text-[10px] font-bold absolute -top-4">5. MOBILE NO:</span>
                </div>

                <div className="absolute w-[40%] border-b border-black" style={{ top: '44%', left: '55%' }}>
                    <span className="text-[10px] font-bold absolute -top-4">6. SEX:</span>
                    <span className="text-[8px] opacity-30 italic">[M / F / O]</span>
                </div>

                <div className="absolute w-[45%] border-b border-black" style={{ top: '49%', left: '5%' }}>
                    <span className="text-[10px] font-bold absolute -top-4">7. D.O.B:</span>
                </div>

                <div className="absolute w-[40%] border-b border-black" style={{ top: '49%', left: '55%' }}>
                    <span className="text-[10px] font-bold absolute -top-4">8. OCCUPATION:</span>
                </div>

                <div className="absolute w-[30%] h-[10%] border-2 border-black/40 border-dashed" style={{ bottom: '5%', right: '5%' }}>
                    <span className="text-[8px] font-black absolute -top-4 right-0 uppercase">Signature of Applicant</span>
                </div>
            </div>

            {/* Highlighting Overlay */}
            {!isCompleted && (
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none z-30" preserveAspectRatio="none">
                <mask id="guideMask">
                  <rect x="0" y="0" width="100" height="100" fill="white" />
                  <rect x={currentField.x} y={currentField.y} width={currentField.width} height={currentField.height} fill="black" rx="0.5" />
                </mask>
                <rect x="0" y="0" width="100" height="100" fill="rgba(0,0,0,0.5)" mask="url(#guideMask)" />
                <rect x={currentField.x} y={currentField.y} width={currentField.width} height={currentField.height} fill="none" stroke="#fbbf24" strokeWidth="0.8" rx="0.5" className="animate-pulse" />
              </svg>
            )}
          </div>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-slate-900/90 p-3 rounded-full shadow-2xl z-50 text-white">
            <button onClick={() => setZoom(z => Math.max(0.6, z - 0.2))} className="p-2 hover:bg-white/10 rounded-full"><ZoomOut/></button>
            <span className="w-12 text-center text-xs font-bold">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(3, z + 0.2))} className="p-2 hover:bg-white/10 rounded-full"><ZoomIn/></button>
          </div>
        </div>

        <div className="w-full lg:w-[480px] bg-white flex flex-col shadow-[-40px_0_80px_-20px_rgba(0,0,0,0.1)] z-40 border-l border-slate-200">
          <div className="p-10 flex-1 overflow-y-auto">
            {isCompleted ? (
              <div className="flex flex-col items-center justify-center h-full text-center animate-in zoom-in-95">
                <div className="w-32 h-32 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-10"><CheckCircle2 className="w-16 h-16" /></div>
                <h2 className="text-4xl font-black mb-6">Form Ready!</h2>
                <p className="text-xl text-slate-500 mb-12">Submit the physical form at the counter.</p>
                <button onClick={() => { setIsCompleted(false); setCurrentStep(0); }} className="px-10 py-5 bg-slate-900 text-white rounded-full font-black flex items-center gap-4"><RotateCcw/> Restart</button>
              </div>
            ) : (
              <div key={currentStep} className="animate-in slide-in-from-right-12 duration-700">
                <div className="flex items-center justify-between mb-12">
                  <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black text-xl">{currentStep + 1}</div>
                  <button onClick={playVoice} className={`w-16 h-16 rounded-full flex items-center justify-center ${isSpeaking ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-900 text-white'}`}><Volume2/></button>
                </div>
                <h2 className="text-4xl font-black text-slate-800 mb-10 tracking-tighter">{currentField.name}</h2>
                <div className="p-8 bg-slate-50 rounded-[32px] border-l-[6px] border-yellow-500 mb-10">
                  <p className="text-2xl text-slate-700 font-bold">{currentField.instruction[language] || currentField.instruction.en}</p>
                </div>
                {currentField.type === 'select' && (
                  <div className="relative">
                    <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full px-6 py-4 rounded-2xl border-2 border-slate-200 bg-white font-bold flex justify-between items-center">
                      {selections[currentField.id] || "Choose option..."}
                      <ChevronDown/>
                    </button>
                    {isDropdownOpen && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-100 shadow-2xl z-50 overflow-hidden">
                        {currentField.options?.map(opt => (
                          <button key={opt} onClick={() => handleSelection(currentField.id, opt)} className="w-full px-6 py-4 font-bold text-left hover:bg-blue-50">{opt}</button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="p-10 border-t border-slate-200">
            <div className="flex gap-4">
              <button onClick={handlePrev} disabled={currentStep === 0 || isCompleted} className="h-20 w-24 bg-white border-2 border-slate-100 text-slate-400 rounded-3xl flex items-center justify-center disabled:opacity-20"><ChevronLeft/></button>
              <button onClick={handleNext} disabled={isCompleted} className="flex-1 h-20 bg-slate-900 text-white rounded-3xl font-black uppercase text-xs flex items-center justify-center gap-4">{currentStep === guideSteps.length - 1 ? 'Finish' : 'Next Step'}<ChevronRight/></button>
            </div>
          </div>
        </div>
      </main>
      <AIAssistant language={language} />
    </div>
  );
};

export default PhysicalAccountGuide;