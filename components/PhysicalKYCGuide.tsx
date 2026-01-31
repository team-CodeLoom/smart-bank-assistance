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
  Landmark
} from 'lucide-react';
import Header from './Header';
import AIAssistant from './AIAssistant';

interface PhysicalKYCGuideProps {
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
    id: "account_no",
    name: "Account Number",
    x: 18.5, y: 14.5, width: 30, height: 3,
    instruction: {
      en: "Enter your 11-digit account number.",
      te: "మీ 11 అంకెల ఖాతా సంఖ్యను నమోదు చేయండి.",
      hi: "अपना 11 अंकों का खाता नंबर दर्ज करें।"
    },
    voice: {
      en: "Please write your 11 digit account number in the top left boxes.",
      te: "ఎగువ ఎడమ బాక్స్‌లలో మీ 11 అంకెల ఖాతా సంఖ్యను రాయండి.",
      hi: "कृपया ऊपर बाईं ओर के बॉक्स में अपना 11 अंकों का खाता नंबर लिखें।"
    }
  },
  {
    id: "branch",
    name: "Branch Name",
    x: 55, y: 14.5, width: 40, height: 3,
    instruction: {
      en: "Enter your bank branch name.",
      te: "బ్రాంచ్ పేరు నమోదు చేయండి.",
      hi: "बैंक शाखा का नाम लिखें।"
    },
    voice: {
      en: "Write the name of your branch next to the account number.",
      te: "ఖాతా సంఖ్య పక్కన బ్రాంచ్ పేరు రాయండి.",
      hi: "खाता नंबर के बगल में अपनी शाखा का नाम लिखें।"
    }
  },
  {
    id: "name",
    name: "Full Name",
    x: 18.5, y: 19.5, width: 75, height: 3,
    instruction: {
      en: "Write your name in block letters.",
      te: "పెద్ద అక్షరాలలో మీ పేరు రాయండి.",
      hi: "बड़े अक्षरों में अपना नाम लिखें।"
    },
    voice: {
      en: "Write your full name as per bank records in capital letters.",
      te: "బ్యాంక్ రికార్డుల ప్రకారం మీ పూర్తి పేరును పెద్ద అక్షరాలలో రాయండి.",
      hi: "बैंक रिकॉर्ड के अनुसार अपना पूरा नाम बड़े अक्षरों में लिखें।"
    }
  },
  {
    id: "address_hno",
    name: "Address: House No",
    x: 18.5, y: 28, width: 75, height: 3,
    instruction: {
      en: "Enter House number / Building name.",
      te: "ఇంటి నంబర్ లేదా బిల్డింగ్ పేరు రాయండి.",
      hi: "घर का नंबर या बिल्डिंग का नाम लिखें।"
    },
    voice: {
      en: "Start your address with house or flat number in this row.",
      te: "ఈ వరుసలో ఇంటి లేదా ఫ్లాట్ నంబర్‌తో మీ చిరునామాను ప్రారంభించండి.",
      hi: "इस पंक्ति में घर या फ्लैट नंबर के साथ अपना पता शुरू करें।"
    }
  },
  {
    id: "address_street",
    name: "Address: Street",
    x: 18.5, y: 32, width: 75, height: 3,
    instruction: {
      en: "Enter Street name or Locality.",
      te: "వీధి పేరు లేదా ప్రాంతం రాయండి.",
      hi: "गली का नाम या मोहल्ला लिखें।"
    },
    voice: {
      en: "Write your street name in the second address line.",
      te: "రెండవ అడ్రస్ లైన్‌లో వీధి పేరు రాయండి.",
      hi: "पते की दूसरी पंक्ति में अपनी गली का नाम लिखें।"
    }
  },
  {
    id: "address_city",
    name: "Village / City / District",
    x: 18.5, y: 36, width: 75, height: 3,
    instruction: {
      en: "Enter Village, City and District.",
      te: "గ్రామం, నగరం మరియు జిల్లా రాయండి.",
      hi: "गाँव, शहर और जिला लिखें।"
    },
    voice: {
      en: "Enter your village or city followed by the district name.",
      te: "మీ గ్రామం లేదా నగరం పేరు మరియు జిల్లా పేరు రాయండి.",
      hi: "अपने गाँव या शहर का नाम और उसके बाद जिले का नाम लिखें।"
    }
  },
  {
    id: "address_state",
    name: "State / Pincode",
    x: 18.5, y: 40, width: 75, height: 3,
    instruction: {
      en: "Enter State and 6-digit Pincode.",
      te: "రాష్ట్రం మరియు 6 అంకెల పిన్ కోడ్ రాయండి.",
      hi: "राज्य और 6 अंकों का पिनकोड लिखें।"
    },
    voice: {
      en: "Finally, enter your state and the six digit postal pin code.",
      te: "చివరగా, మీ రాష్ట్రం మరియు ఆరు అంకెల పిన్ కోడ్ నమోదు చేయండి.",
      hi: "अंत में, अपना राज्य और छह अंकों का पिनकोड दर्ज करें।"
    }
  },
  {
    id: "mobile",
    name: "Mobile No",
    x: 18.5, y: 50, width: 45, height: 3,
    instruction: {
      en: "Enter your 10-digit mobile number.",
      te: "మీ 10 అంకెల మొబైల్ సంఖ్య రాయండి.",
      hi: "अपना 10 अंकों का मोबाइल नंबर लिखें।"
    },
    voice: {
      en: "Enter your ten digit mobile number for bank alerts.",
      te: "బ్యాంక్ అలర్ట్‌ల కోసం మీ 10 అంకెల మొబైల్ నంబర్ రాయండి.",
      hi: "बैंक अलर्ट के लिए अपना दस अंकों का मोबाइल नंबर लिखें।"
    }
  },
  {
    id: "sex",
    name: "Sex",
    type: 'select',
    options: ['Male', 'Female', 'Other'],
    x: 65, y: 50, width: 30, height: 3,
    instruction: {
      en: "Select gender.",
      te: "లింగాన్ని ఎంచుకోండి.",
      hi: "लिंग चुनें।"
    },
    voice: {
      en: "Mark your gender in the space provided.",
      te: "కేటాయించిన స్థలంలో మీ లింగాన్ని గుర్తించండి.",
      hi: "दिए गए स्थान में अपना लिंग अंकित करें।"
    }
  },
  {
    id: "occupation",
    name: "Occupation",
    type: 'select',
    options: ["Student", "Farmer", "Business", "Govt Service", "Private Service", "Others"],
    x: 18.5, y: 55, width: 45, height: 3,
    instruction: {
      en: "Select occupation.",
      te: "వృత్తిని ఎంచుకోండి.",
      hi: "व्यवसाय चुनें।"
    },
    voice: {
      en: "Select your occupation and write it in the box.",
      te: "మీ వృత్తిని ఎంచుకుని బాక్స్‌లో రాయండి.",
      hi: "अपना व्यवसाय चुनें और उसे बॉक्स में लिखें।"
    }
  },
  {
    id: "nationality",
    name: "Nationality",
    type: 'checkbox',
    options: ["Indian", "Others"],
    x: 65, y: 55, width: 30, height: 3,
    instruction: {
      en: "Tick your nationality.",
      te: "జాతీయతను టిక్ చేయండి.",
      hi: "अपनी राष्ट्रीयता पर टिक करें।"
    },
    voice: {
      en: "Choose Indian if you are an Indian citizen.",
      te: "మీరు భారతీయ పౌరులైతే ఇండియన్ ఎంచుకోండి.",
      hi: "यदि आप भारतीय नागरिक हैं तो भारतीय चुनें।"
    }
  },
  {
    id: "income",
    name: "Annual Income",
    x: 18.5, y: 60, width: 75, height: 3,
    instruction: {
      en: "Enter total annual income.",
      te: "మొత్తం వార్షిక ఆదాయాన్ని రాయండి.",
      hi: "कुल वार्षिक आय लिखें।"
    },
    voice: {
      en: "Provide your approximate yearly income in figures.",
      te: "మీ సుమారు వార్షిక ఆదాయాన్ని అంకెలలో రాయండి.",
      hi: "अपनी अनुमानित वार्षिक आय अंकों में लिखें।"
    }
  }
];

const PhysicalKYCGuide: React.FC<PhysicalKYCGuideProps> = ({ language, setLanguage, onBack }) => {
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
    const voiceMap: Record<string, string> = { en: 'en-US', te: 'te-IN', hi: 'hi-IN' };
    const utterance = new SpeechSynthesisUtterance(step.voice[language] || step.voice.en);
    utterance.lang = voiceMap[language] || 'en-US';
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

  // Fixed missing handleSelection function to resolve 'Cannot find name' error.
  const handleSelection = (id: string, value: string) => {
    setSelections(prev => ({ ...prev, [id]: value }));
    setIsDropdownOpen(false);
  };

  const currentField = guideSteps[currentStep];

  return (
    <div className="fixed inset-0 flex flex-col bg-slate-100 animate-in fade-in z-[60]">
      <Header onBack={onBack} currentLanguage={language} setLanguage={setLanguage} />
      <main className="flex-1 flex flex-col lg:flex-row pt-20 overflow-hidden">
        <div className="flex-1 bg-slate-300 relative overflow-hidden flex items-center justify-center p-8">
          <div className="relative bg-white shadow-2xl transition-all border border-slate-400 overflow-hidden" style={{ width: 'min(90vw, 800px)', aspectRatio: '1 / 1.414', transform: `scale(${zoom})` }}>
            {/* Precise Mock KYC Form */}
            <div className="absolute inset-0 p-[5%] font-serif text-black pointer-events-none">
              <div className="flex items-center gap-2 mb-8 border-b-2 border-black pb-2">
                <Landmark className="w-8 h-8"/>
                <span className="font-black text-xl uppercase">KYC Data Updation</span>
              </div>
              <div className="absolute w-[30%] border-b border-black" style={{ top: '17.5%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">ACCOUNT NO:</span></div>
              <div className="absolute w-[40%] border-b border-black" style={{ top: '17.5%', left: '55%' }}><span className="text-[9px] font-bold absolute -top-4">BRANCH:</span></div>
              <div className="absolute w-[75%] border-b border-black" style={{ top: '22.5%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">1. NAME:</span></div>
              <div className="absolute w-[75%] border-b border-black" style={{ top: '31%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">2. ADDRESS:</span></div>
              <div className="absolute w-[75%] border-b border-black" style={{ top: '35%', left: '18.5%' }}></div>
              <div className="absolute w-[75%] border-b border-black" style={{ top: '39%', left: '18.5%' }}></div>
              <div className="absolute w-[75%] border-b border-black" style={{ top: '43%', left: '18.5%' }}></div>
              <div className="absolute w-[45%] border-b border-black" style={{ top: '53%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">3. MOBILE:</span></div>
              <div className="absolute w-[30%] border-b border-black" style={{ top: '53%', left: '65%' }}><span className="text-[9px] font-bold absolute -top-4">4. SEX:</span></div>
              <div className="absolute w-[45%] border-b border-black" style={{ top: '58%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">5. OCCUPATION:</span></div>
              <div className="absolute w-[30%] border-b border-black" style={{ top: '58%', left: '65%' }}><span className="text-[9px] font-bold absolute -top-4">6. NATIONALITY:</span></div>
              <div className="absolute w-[75%] border-b border-black" style={{ top: '63%', left: '18.5%' }}><span className="text-[9px] font-bold absolute -top-4">7. ANNUAL INCOME:</span></div>
            </div>
            {!isCompleted && (
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none z-30" preserveAspectRatio="none">
                <mask id="kycMask">
                  <rect x="0" y="0" width="100" height="100" fill="white" />
                  <rect x={currentField.x} y={currentField.y} width={currentField.width} height={currentField.height} fill="black" rx="0.5" />
                </mask>
                <rect x="0" y="0" width="100" height="100" fill="rgba(0,0,0,0.5)" mask="url(#kycMask)" />
                <rect x={currentField.x} y={currentField.y} width={currentField.width} height={currentField.height} fill="none" stroke="#fbbf24" strokeWidth="0.8" rx="0.5" className="animate-pulse" />
              </svg>
            )}
          </div>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-slate-900/90 p-3 rounded-full text-white">
            <button onClick={() => setZoom(z => Math.max(0.6, z - 0.2))} className="p-2"><ZoomOut/></button>
            <span className="w-12 text-center text-xs">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(3, z + 0.2))} className="p-2"><ZoomIn/></button>
          </div>
        </div>
        <div className="w-full lg:w-[480px] bg-white border-l border-slate-200 flex flex-col">
          <div className="p-10 flex-1 overflow-y-auto">
            {isCompleted ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <CheckCircle2 className="w-16 h-16 text-green-500 mb-6" />
                <h2 className="text-3xl font-black mb-4">KYC Complete</h2>
                <button onClick={() => { setIsCompleted(false); setCurrentStep(0); }} className="px-10 py-5 bg-slate-900 text-white rounded-full">Restart</button>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-10">
                  <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold">{currentStep + 1}</div>
                  <button onClick={playVoice} className="w-14 h-14 rounded-full bg-slate-900 text-white flex items-center justify-center"><Volume2/></button>
                </div>
                <h2 className="text-3xl font-black mb-8">{currentField.name}</h2>
                <div className="p-6 bg-slate-50 border-l-4 border-yellow-500 mb-8"><p className="text-xl font-bold">{currentField.instruction[language] || currentField.instruction.en}</p></div>
                {currentField.type === 'select' && (
                   <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full p-4 border rounded-xl flex justify-between">
                     {selections[currentField.id] || "Choose..."} <ChevronDown/>
                   </button>
                )}
                {isDropdownOpen && <div className="mt-2 border rounded-xl overflow-hidden shadow-lg">{currentField.options?.map(o => <button key={o} onClick={() => handleSelection(currentField.id, o)} className="w-full p-3 text-left hover:bg-slate-50">{o}</button>)}</div>}
              </div>
            )}
          </div>
          <div className="p-10 border-t flex gap-4">
             <button onClick={handlePrev} className="p-5 border rounded-2xl disabled:opacity-30" disabled={currentStep === 0}><ChevronLeft/></button>
             <button onClick={handleNext} className="flex-1 bg-slate-900 text-white rounded-2xl font-bold uppercase tracking-widest">{currentStep === guideSteps.length-1 ? 'Finish' : 'Next'}</button>
          </div>
        </div>
      </main>
      <AIAssistant language={language} />
    </div>
  );
};

export default PhysicalKYCGuide;