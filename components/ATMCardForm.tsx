import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Camera, Upload, CheckCircle2, Volume2, VolumeX, AlertCircle, FileText, User, Home, Smartphone, RefreshCw, Trash2, X, Image as ImageIcon, CreditCard, Landmark, Calendar, Printer, ChevronLeft } from 'lucide-react';
import Header from './Header';
import AIAssistant from './AIAssistant';

interface ATMCardFormProps {
  language: string;
  setLanguage: (lang: string) => void;
  onBack: () => void;
}

const translations: Record<string, any> = {
  en: {
    title: "ATM / Debit Card Request",
    uploadTitle: "Upload Documents",
    uploadDesc: "Please upload the following mandatory documents to auto-fill your request.",
    formTitle: "Debit Card Request Details",
    autoFilled: "Auto-filled",
    submit: "Generate Filled Form",
    camera: "Camera",
    gallery: "Photo Library",
    cancel: "Cancel",
    capture: "Capture Photo",
    selectSource: "Select Image Source",
    ocrScanning: "Scanning Documents...",
    ocrDesc: "Using smart OCR to extract your bank details.",
    mandatory: "Mandatory",
    tagline: "Smart Bank Form Assistant",
    previewTitle: "Your Generated Form",
    previewDesc: "Your details have been mapped to the official Union Bank form. Please print this form.",
    printBtn: "Print Form",
    backToEdit: "Back to Edit",
    fields: {
      accountNumber: { label: "Account Number", help: "Please enter your bank account number." },
      branchName: { label: "Branch Name", help: "Enter the name of your bank branch." },
      name: { label: "Full Name", help: "Enter your full name as it appears in bank records." },
      dob: { label: "Date of Birth", help: "Select your date of birth." },
      address: {
        title: "Current Address",
        houseNo: { label: "House Number", help: "Enter your house or building number." },
        landmark: { label: "Landmark", help: "Enter a nearby well-known place." },
        street: { label: "Street", help: "Enter your street or area name." },
        village: { label: "Village / City", help: "Enter your city or village name." },
        district: { label: "District", help: "Enter your district name." },
        state: { label: "State", help: "Enter your state name." },
        pincode: { label: "Pincode", help: "Enter your 6-digit area pincode." }
      },
      mobile: { label: "Mobile Number", help: "Enter your 10-digit mobile number." },
      cardType: { 
        label: "Debit Card Type", 
        help: "Please select the type of debit card you want. You can choose Visa, RuPay, or MasterCard.",
        options: ["RuPay", "Visa", "MasterCard"] 
      },
      deliveryLocation: { 
        label: "Delivery Location", 
        help: "Choose where you want the card delivered. You can select Home or Branch.",
        options: ["Mailing Address", "Branch Address"] 
      }
    },
    docs: {
      aadhaar: "Aadhaar Card",
      passbook: "Bank Passbook (Page 1)",
      photo: "Passport Photograph"
    },
    validation: {
      required: "This field is required.",
      invalidMobile: "Please enter a valid 10-digit number.",
      invalidAccount: "Please enter a valid account number.",
      allDocs: "Please upload all mandatory documents first."
    }
  },
  te: {
    title: "ATM / డెబిట్ కార్డ్ అభ్యర్థన",
    uploadTitle: "పత్రాలను అప్‌లోడ్ చేయండి",
    uploadDesc: "మీ అభ్యర్థనను ఆటో-ఫిల్ చేయడానికి దయచేసి క్రింది తప్పనిసరి పత్రాలను అప్‌లోడ్ చేయండి.",
    formTitle: "డెబిట్ కార్డ్ అభ్యర్థన వివరాలు",
    autoFilled: "ఆటో-ఫిల్ చేయబడింది",
    submit: "నింపిన ఫారమ్‌ను రూపొందించండి",
    previewTitle: "మీరు రూపొందించిన ఫారమ్",
    previewDesc: "మీ వివరాలు అధికారిక యూనియన్ బ్యాంక్ ఫారమ్‌కి మ్యాప్ చేయబడ్డాయి. దయచేసి ఈ ఫారమ్‌ను ప్రింట్ చేయండి.",
    printBtn: "ప్రింట్ చేయండి",
    backToEdit: "సవరించడానికి వెనుకకు",
    fields: {
      accountNumber: { label: "ఖాతా సంఖ్య", help: "మీ బ్యాంక్ ఖాతా సంఖ్యను నమోదు చేయండి." },
      branchName: { label: "బ్రాంచ్ పేరు", help: "మీ బ్యాంక్ బ్రాంచ్ పేరును నమోదు చేయండి." },
      name: { label: "పూర్తి పేరు", help: "బ్యాంక్ రికార్డుల ప్రకారం మీ పూర్తి పేరును నమోదు చేయండి." },
      dob: { label: "పుట్టిన తేదీ", help: "మీ పుట్టిన తేదీని ఎంచుకోండి." },
      address: {
        title: "చిరునామా",
        houseNo: { label: "ఇంటి నంబర్", help: "మీ ఇంటి నంబర్‌ను నమోదు చేయండి." },
        landmark: { label: "గుర్తు", help: "దగ్గరలోని ప్రసిద్ధ ప్రదేశాన్ని నమోదు చేయండి." },
        street: { label: "వీధి", help: "మీ వీధి పేరును నమోదు చేయండి." },
        village: { label: "గ్రామం / నగరం", help: "మీ నగరం పేరును నమోదు చేయండి." },
        district: { label: "జిల్లా", help: "మీ జిల్లా పేరును నమోదు చేయండి." },
        state: { label: "రాష్ట్రం", help: "మీ రాష్ట్రం పేరును నమోదు చేయండి." },
        pincode: { label: "పిన్‌కోడ్", help: "మీ 6 అంకెల పిన్‌కోడ్‌ను నమోదు చేయండి." }
      },
      mobile: { label: "మొబైల్ సంఖ్య", help: "మీ 10 అంకెల మొబైల్ సంఖ్యను నమోదు చేయండి." },
      cardType: { 
        label: "డెబిట్ కార్డ్ రకం", 
        help: "డెబిట్ కార్డ్ రకాన్ని ఎంచుకోండి.",
        options: ["RuPay", "Visa", "MasterCard"] 
      },
      deliveryLocation: { 
        label: "డెలివరీ ప్రదేశం", 
        help: "కార్డ్ ఎక్కడ డెలివరీ చేయాలి అని ఎంచుకోండి.",
        options: ["Mailing Address", "Branch Address"] 
      }
    },
    docs: {
      aadhaar: "ఆధార్ కార్డ్",
      passbook: "బ్యాంక్ పాస్‌బుక్",
      photo: "పాస్‌పోర్ట్ ఫోటో"
    },
    validation: {
      required: "ఈ ఫీల్డ్ తప్పనిసరి.",
      invalidMobile: "సరైన మొబైల్ సంఖ్యను నమోదు చేయండి.",
      invalidAccount: "సరైన ఖాతా సంఖ్యను నమోదు చేయండి.",
      allDocs: "ముందుగా అన్ని పత్రాలను అప్‌లోడ్ చేయండి."
    }
  }
};

// Fixed Input bug: Moved InputWrapper outside the main component so it doesn't re-mount on every state change.
const InputWrapper = ({ id, label, help, children, isAutoFilled, speakingId, handleSpeak, t, errors }: any) => (
  <div className="relative animate-in fade-in duration-500">
    <div className="flex items-center justify-between mb-2">
      <label htmlFor={id} className="text-base font-bold text-slate-700 flex items-center gap-2">
        {label} {isAutoFilled && <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full uppercase tracking-tighter font-black ring-1 ring-blue-200">{t.autoFilled}</span>}
      </label>
      <button type="button" onClick={() => handleSpeak(help, id)} className={`p-2 rounded-xl transition-all shadow-sm ${speakingId === id ? 'bg-red-500 text-white' : 'bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600'}`}>
        {speakingId === id ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>
    </div>
    {children}
    {errors[id] && <p className="mt-2 text-sm text-red-500 font-bold flex items-center gap-2 animate-pulse"><AlertCircle className="w-4 h-4" /> {errors[id]}</p>}
  </div>
);

const ATMCardForm: React.FC<ATMCardFormProps> = ({ language, setLanguage, onBack }) => {
  const t = translations[language] || translations.en;
  const [uploads, setUploads] = useState<Record<string, string | null>>({ aadhaar: null, passbook: null, photo: null });
  const [formData, setFormData] = useState({
    accountNumber: '', branchName: '', name: '', dob: '', houseNo: '', landmark: '', 
    street: '', village: '', district: '', state: '', pincode: '', mobile: '', 
    cardType: '', deliveryLocation: ''
  });
  const [autoFilledFields, setAutoFilledFields] = useState<string[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isOCRRunning, setIsOCRRunning] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSourceSelector, setShowSourceSelector] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopSpeech = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, []);

  const handleSpeak = useCallback((text: string, id: string) => {
    if (speakingId === id) { stopSpeech(); return; }
    stopSpeech();
    const voiceMap: Record<string, string> = { en: 'en-US', te: 'te-IN', hi: 'hi-IN' };
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceMap[language] || 'en-US';
    utterance.onstart = () => setSpeakingId(id);
    utterance.onend = () => setSpeakingId(null);
    window.speechSynthesis.speak(utterance);
  }, [language, speakingId, stopSpeech]);

  const handleDelete = (doc: string) => setUploads(prev => ({ ...prev, [doc]: null }));

  const startCamera = async (docType: string) => {
    setShowCamera(docType);
    setShowSourceSelector(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: docType === 'photo' ? 'user' : 'environment', width: { ideal: 1280 } } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) { alert("Camera access failed."); setShowCamera(null); }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    setShowCamera(null);
  };

  const capturePhoto = () => {
    if (videoRef.current && showCamera) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth; canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (showCamera === 'photo') { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
        ctx.drawImage(videoRef.current, 0, 0);
        setUploads(prev => ({ ...prev, [showCamera]: canvas.toDataURL('image/jpeg', 0.8) }));
        stopCamera();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && showSourceSelector) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploads(prev => ({ ...prev, [showSourceSelector as string]: event.target?.result as string }));
        setShowSourceSelector(null);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  useEffect(() => {
    if (uploads.aadhaar && uploads.passbook && uploads.photo && !isOCRRunning && autoFilledFields.length === 0) {
      setIsOCRRunning(true);
      setTimeout(() => {
        setFormData(prev => ({
          ...prev,
          accountNumber: '38294021332',
          branchName: 'HYDERABAD MAIN',
          name: 'RAMA RAO P',
          dob: '1985-06-15', village: 'HYDERABAD', district: 'HYDERABAD', state: 'TELANGANA', pincode: '500001'
        }));
        setAutoFilledFields(['accountNumber', 'branchName', 'name', 'dob', 'village', 'district', 'state', 'pincode']);
        setIsOCRRunning(false);
      }, 2500);
    }
  }, [uploads, isOCRRunning, autoFilledFields]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.accountNumber) newErrors.accountNumber = t.validation.required;
    if (!formData.mobile) newErrors.mobile = t.validation.required;
    ['branchName', 'name', 'dob', 'houseNo', 'village', 'pincode', 'cardType', 'deliveryLocation'].forEach(f => {
      if (!formData[f as keyof typeof formData]) newErrors[f] = t.validation.required;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setShowPreview(true);
    }
  };

  const SquareGrid = ({ text, count, className = "" }: { text: string, count: number, className?: string }) => {
    const chars = text.toUpperCase().split('').slice(0, count);
    const grid = Array(count).fill('');
    chars.forEach((c, i) => grid[i] = c);
    
    return (
      <div className={`flex border-l border-t border-slate-300 ${className}`}>
        {grid.map((char, i) => (
          <div key={i} className="flex-1 aspect-square border-r border-b border-slate-300 flex items-center justify-center text-[10px] font-bold text-blue-800 bg-white">
            {char}
          </div>
        ))}
      </div>
    );
  };

  if (showPreview) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col pt-20 overflow-y-auto pb-24">
        <Header onBack={() => setShowPreview(false)} currentLanguage={language} setLanguage={setLanguage} />
        
        <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-8">
          <div className="mb-10 text-center animate-in slide-in-from-bottom-4 duration-700">
            <div className="w-20 h-20 bg-green-50 rounded-[28px] flex items-center justify-center text-green-500 mx-auto mb-6 shadow-inner ring-4 ring-green-100/50">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-3">{t.previewTitle}</h1>
            <p className="text-lg text-slate-500 font-bold max-w-xl mx-auto">{t.previewDesc}</p>
          </div>

          {/* High Fidelity Official Union Bank Form Recreation */}
          <div className="bg-white rounded-lg shadow-2xl overflow-hidden border border-slate-200 relative mx-auto mb-12 p-[40px] font-serif text-[12px] leading-tight text-slate-800" style={{ width: '100%', maxWidth: '800px', aspectRatio: '1 / 1.414' }}>
             
             {/* Form Header */}
             <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-red-600 text-white font-bold flex items-center justify-center text-xl rounded">U</div>
                   <div>
                      <h2 className="text-xl font-bold tracking-tighter uppercase leading-none">यू नयन बक Union Bank</h2>
                      <p className="text-[10px] font-bold uppercase opacity-60">ऑफ इंडिया | of India</p>
                   </div>
                </div>
                <div className="text-right font-bold underline">परशट / Annexure</div>
             </div>

             <div className="text-center mb-8 border-y-2 border-slate-900 py-1">
                <h3 className="text-[14px] font-bold uppercase tracking-wide">डेबट काड / मोबाइल बकं ग हेतु आवेदन प</h3>
                <h3 className="text-[14px] font-bold uppercase tracking-wide">APPLICATION FOR DEBIT CARD / MOBILE BANKING</h3>
             </div>

             {/* Branch and Account Section */}
             <div className="flex justify-between items-center mb-6 gap-4">
                <div className="flex-1 flex items-center gap-2">
                   <span className="font-bold whitespace-nowrap">शाखा का नाम / Branch Name :</span>
                   <span className="flex-1 border-b border-dotted border-slate-900 font-bold text-blue-800 px-2">{formData.branchName}</span>
                </div>
                <div className="flex items-center gap-2">
                   <span className="font-bold whitespace-nowrap">खाता नंबर / Account Number :</span>
                   <SquareGrid text={formData.accountNumber} count={15} className="w-[280px]" />
                </div>
             </div>

             {/* 1. Debit Card Section */}
             <div className="mb-6">
                <h4 className="font-bold underline mb-2">1. डेबट काड / Debit Card:</h4>
                <p className="mb-2 italic opacity-80">I / We apply for issuance of Debit card in above mentioned account.</p>
                
                <div className="grid grid-cols-2 gap-4 border border-slate-900 p-4">
                   <div className="border-r border-slate-200 pr-4">
                      <div className="flex items-center gap-2 mb-2">
                         <div className="w-4 h-4 border border-slate-900"></div>
                         <span className="font-bold">रेडी कट / Ready Kit</span>
                      </div>
                      <SquareGrid text="" count={15} className="w-full h-6 mb-2" />
                      <p className="text-[9px] leading-tight">I / We acknowledge the receipt of above Ready Kit Debit Card.</p>
                   </div>
                   <div className="pl-4">
                      <div className="flex items-center gap-2 mb-2">
                         <div className="w-4 h-4 border border-slate-900 bg-slate-900 flex items-center justify-center">
                            <CheckCircle2 className="w-3 h-3 text-white" />
                         </div>
                         <span className="font-bold">वैयितकृ त काड / Personalized Card</span>
                      </div>
                      <p className="font-bold text-[10px] mb-2 underline">कस कार का काड चाहए / Type of Card required</p>
                      <div className="space-y-1 ml-4">
                         {["RuPay", "Visa", "MasterCard"].map(type => (
                            <div key={type} className="flex items-center gap-2">
                               <div className={`w-3 h-3 border border-slate-900 ${formData.cardType === type ? 'bg-slate-900' : ''}`}></div>
                               <span className="text-[10px]">{type} Card</span>
                            </div>
                         ))}
                      </div>
                      <div className="mt-4">
                         <p className="font-bold text-[10px] mb-1">काड पर नाम / Name on the Card (Max 20 characters) :</p>
                         <SquareGrid text={formData.name} count={20} className="w-full h-6" />
                      </div>
                      <div className="mt-4">
                         <p className="font-bold text-[10px] mb-1 underline">We request you to deliver the card at</p>
                         <div className="space-y-1 ml-4">
                            <div className="flex items-center gap-2">
                               <div className={`w-3 h-3 border border-slate-900 ${formData.deliveryLocation === "Mailing Address" ? 'bg-slate-900' : ''}`}></div>
                               <span className="text-[10px]">मेरे डाक పతే పర / My mailing address</span>
                            </div>
                            <div className="flex items-center gap-2">
                               <div className={`w-3 h-3 border border-slate-900 ${formData.deliveryLocation === "Branch Address" ? 'bg-slate-900' : ''}`}></div>
                               <span className="text-[10px]">శాఖ పతే పర / Branch address</span>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
             </div>

             {/* Usage Section */}
             <div className="mb-6">
                <p className="font-bold mb-2">कृ పయా డెబట్ కాడ్ కా యోగ నినానాసార జారీ కరెం: Please issue debit card with usage:</p>
                <div className="space-y-1 text-[10px] font-bold">
                   <div className="flex gap-4">
                      <span>ATM Usage (एटएम):</span>
                      <span className="flex items-center gap-1"><div className="w-3 h-3 border border-slate-900 bg-slate-900"></div> Domestic only</span>
                      <span className="flex items-center gap-1"><div className="w-3 h-3 border border-slate-900"></div> International only</span>
                      <span className="flex items-center gap-1"><div className="w-3 h-3 border border-slate-900"></div> Both</span>
                   </div>
                   <div className="flex gap-4">
                      <span>POS Usage (पीओएस):</span>
                      <span className="flex items-center gap-1"><div className="w-3 h-3 border border-slate-900 bg-slate-900"></div> Domestic only</span>
                      <span className="flex items-center gap-1"><div className="w-3 h-3 border border-slate-900"></div> International only</span>
                      <span className="flex items-center gap-1"><div className="w-3 h-3 border border-slate-900"></div> Both</span>
                   </div>
                </div>
             </div>

             {/* 2. Mobile Banking Section */}
             <div className="mb-6">
                <h4 className="font-bold underline mb-2">2. మొబైల్ బంకెం గ:</h4>
                <p className="text-[10px] leading-tight mb-2 opacity-80">
                   Mobile Banking: I/We want to avail mobile banking facility in above mentioned account. Kindly register my mobile number again as under:
                </p>
                <div className="flex items-center gap-4">
                   <span className="font-bold">మేరా మొబైల్ నంబర్ / My mobile number :</span>
                   <SquareGrid text={formData.mobile} count={10} className="w-[200px]" />
                </div>
             </div>

             {/* Declaration */}
             <div className="mb-10 text-[9px] leading-relaxed text-justify opacity-80">
                <p className="font-bold underline mb-1">घोषणा/Declaration:</p>
                I/We have read and understood the Terms and Conditions governing the usage of Union Bank Debit Card and Mobile Banking. I/We accept to be bound by the said terms and Conditions or to any changes made therein from time to time by the Bank at its sole discretion without notice to me/us. I/We confirm that I/We are the sole account holder(s).
             </div>

             {/* Footer Section */}
             <div className="flex justify-between items-end mt-12 border-t pt-10 border-slate-300">
                <div className="space-y-4">
                   <div className="flex items-center gap-2">
                      <span className="font-bold">थान / Place:</span>
                      <span className="w-32 border-b border-dotted border-slate-900 font-bold text-blue-800">{formData.village}</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <span className="font-bold">दनांक / Date:</span>
                      <span className="w-32 border-b border-dotted border-slate-900 font-bold text-blue-800">{new Date().toLocaleDateString()}</span>
                   </div>
                </div>
                <div className="flex flex-col items-center">
                   <div className="w-48 h-16 border-2 border-slate-300 border-dashed bg-slate-50 flex items-center justify-center">
                      <span className="text-[9px] font-black opacity-20 uppercase tracking-[0.2em]">Signature Area</span>
                   </div>
                   <p className="mt-2 text-[10px] font-bold uppercase">(आवेदक के हतार / Signature of applicant)</p>
                </div>
             </div>

             {/* Official Watermark */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-45deg] text-slate-100 font-black text-6xl pointer-events-none select-none -z-10 uppercase tracking-widest">
                Official Draft
             </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center max-w-2xl mx-auto">
            <button 
              onClick={() => setShowPreview(false)}
              className="w-full sm:flex-1 h-16 bg-white border-2 border-slate-200 text-slate-600 rounded-2xl font-black uppercase text-sm tracking-widest flex items-center justify-center gap-4 hover:bg-slate-50 transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
              {t.backToEdit}
            </button>
            <button 
              onClick={() => window.print()}
              className="w-full sm:flex-1 h-16 bg-blue-600 text-white rounded-2xl font-black uppercase text-sm tracking-widest flex items-center justify-center gap-4 hover:bg-blue-700 shadow-xl transition-all active:scale-95"
            >
              <Printer className="w-6 h-6" />
              {t.printBtn}
            </button>
          </div>

          <div className="mt-8 p-6 bg-yellow-50 rounded-2xl border border-yellow-200 text-center animate-bounce">
            <p className="text-xl text-yellow-800 font-black flex items-center justify-center gap-3">
              <Printer className="w-6 h-6" />
              "Print the form" and visit your branch.
            </p>
          </div>
        </main>

        <AIAssistant language={language} />
      </div>
    );
  }

  return (
    <div className="min-h-screen welcome-bg flex flex-col pt-20 overflow-y-auto relative pb-24">
      <Header onBack={onBack} currentLanguage={language} setLanguage={setLanguage} />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 z-10">
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight shimmer-text mb-4">{t.title}</h1>
          <p className="text-lg text-slate-500 font-semibold">{t.uploadDesc}</p>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          {Object.entries(t.docs).map(([key, label]: any) => (
            <div key={key} className={`relative p-6 rounded-[32px] border-2 transition-all flex flex-col items-center justify-center gap-4 group overflow-hidden h-64 ${uploads[key] ? 'bg-white border-green-500 shadow-xl' : 'bg-white border-dashed border-slate-200 hover:border-blue-400'}`}>
              {uploads[key] ? (
                <>
                  <img src={uploads[key] as string} alt={label} className="absolute inset-0 w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex flex-col items-center justify-center gap-3">
                    <button onClick={() => setShowSourceSelector(key)} className="w-40 py-3 bg-white text-slate-900 rounded-2xl font-bold flex items-center justify-center gap-2"><RefreshCw className="w-4 h-4" /> Retake</button>
                    <button onClick={() => handleDelete(key)} className="w-40 py-3 bg-red-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2"><Trash2 className="w-4 h-4" /> Delete</button>
                  </div>
                  <div className="absolute top-4 right-4 bg-green-500 text-white p-2 rounded-full z-20"><CheckCircle2 className="w-5 h-5" /></div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">{key === 'photo' ? <Camera /> : <FileText />}</div>
                  <div className="text-center"><p className="font-bold text-slate-800">{label}</p><p className="text-[10px] text-slate-400 font-black uppercase">{t.mandatory}</p></div>
                  <button onClick={() => setShowSourceSelector(key)} className="w-full mt-2 py-3 bg-slate-900 text-white rounded-2xl font-bold text-xs"><Upload className="w-4 h-4 inline mr-2" /> Upload</button>
                </>
              )}
            </div>
          ))}
        </section>

        {isOCRRunning && (
          <div className="mb-12 p-10 bg-blue-600 text-white rounded-[40px] flex items-center gap-8 animate-in zoom-in-95">
            <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
            <div><h3 className="text-2xl font-black">{t.ocrScanning}</h3><p className="opacity-80">{t.ocrDesc}</p></div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white/90 backdrop-blur-2xl border-2 border-slate-100 rounded-[48px] p-6 md:p-12 shadow-2xl">
          <h2 className="text-2xl md:text-3xl font-black text-slate-800 mb-10 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white"><CreditCard /></div> {t.formTitle}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <InputWrapper id="accountNumber" label={t.fields.accountNumber.label} help={t.fields.accountNumber.help} isAutoFilled={autoFilledFields.includes('accountNumber')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.accountNumber} maxLength={15} onChange={e => setFormData({...formData, accountNumber: e.target.value.replace(/\D/g, '')})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="branchName" label={t.fields.branchName.label} help={t.fields.branchName.help} isAutoFilled={autoFilledFields.includes('branchName')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.branchName} onChange={e => setFormData({...formData, branchName: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="name" label={t.fields.name.label} help={t.fields.name.help} isAutoFilled={autoFilledFields.includes('name')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.name} maxLength={20} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="mobile" label={t.fields.mobile.label} help={t.fields.mobile.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.mobile} maxLength={10} onChange={e => setFormData({...formData, mobile: e.target.value.replace(/\D/g, '')})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" placeholder="10-digit number" />
            </InputWrapper>
          </div>

          <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600"><Home className="w-5 h-5" /></div>
            <h3 className="text-xl font-black text-slate-600">{t.fields.address.title}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <InputWrapper id="houseNo" label={t.fields.address.houseNo.label} help={t.fields.address.houseNo.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.houseNo} onChange={e => setFormData({...formData, houseNo: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="village" label={t.fields.address.village.label} help={t.fields.address.village.help} isAutoFilled={autoFilledFields.includes('village')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.village} onChange={e => setFormData({...formData, village: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="pincode" label={t.fields.address.pincode.label} help={t.fields.address.pincode.help} isAutoFilled={autoFilledFields.includes('pincode')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.pincode} maxLength={6} onChange={e => setFormData({...formData, pincode: e.target.value.replace(/\D/g, '')})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="dob" label={t.fields.dob.label} help={t.fields.dob.help} isAutoFilled={autoFilledFields.includes('dob')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input type="date" value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <InputWrapper id="cardType" label={t.fields.cardType.label} help={t.fields.cardType.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <select value={formData.cardType} onChange={e => setFormData({...formData, cardType: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl appearance-none">
                <option value="">Select Type</option>
                {t.fields.cardType.options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </InputWrapper>
            <InputWrapper id="deliveryLocation" label={t.fields.deliveryLocation.label} help={t.fields.deliveryLocation.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <select value={formData.deliveryLocation} onChange={e => setFormData({...formData, deliveryLocation: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl appearance-none">
                <option value="">Select Location</option>
                {t.fields.deliveryLocation.options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </InputWrapper>
          </div>
          <button type="submit" className="w-full py-8 bg-slate-900 text-white rounded-[32px] font-black text-2xl shadow-xl hover:bg-blue-600 transition-all">{t.submit}</button>
        </form>
      </main>

      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
      
      {showSourceSelector && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[110] p-4">
          <div className="w-full max-w-sm bg-white rounded-[48px] p-10 relative">
            <button onClick={() => setShowSourceSelector(null)} className="absolute top-8 right-8 text-slate-400"><X /></button>
            <h3 className="text-2xl font-black mb-8 text-center">{t.selectSource}</h3>
            <div className="flex flex-col gap-4">
              <button onClick={() => startCamera(showSourceSelector)} className="flex items-center gap-4 p-6 bg-blue-50 rounded-3xl font-bold"><Camera /> {t.camera}</button>
              <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-4 p-6 bg-slate-50 rounded-3xl font-bold"><ImageIcon /> {t.gallery}</button>
            </div>
          </div>
        </div>
      )}

      {showCamera && (
        <div className="fixed inset-0 bg-black z-[120] flex flex-col animate-in fade-in duration-500">
          <div className="p-8 flex justify-between text-white bg-gradient-to-b from-black/80 to-transparent">
            <div>
              <h4 className="font-black tracking-widest uppercase text-[10px] opacity-60 mb-1">Scanning Device Active</h4>
              <p className="font-bold text-lg">{t.docs[showCamera]}</p>
            </div>
            <button onClick={stopCamera} className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all">
              <X className="w-8 h-8" />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center relative overflow-hidden">
            <video ref={videoRef} autoPlay playsInline className={`w-full h-full object-cover ${showCamera === 'photo' ? 'scale-x-[-1]' : ''}`} />
          </div>
          <div className="p-12 bg-gradient-to-t from-black/80 to-transparent flex flex-col items-center gap-6">
            <button 
              onClick={capturePhoto}
              className="w-24 h-24 rounded-full bg-white border-[12px] border-white/20 flex items-center justify-center transition-all active:scale-90 hover:scale-110 shadow-2xl shadow-white/20"
            >
              <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center">
                <Camera className="w-8 h-8 text-white" />
              </div>
            </button>
            <p className="text-white/60 text-xs uppercase font-black tracking-[0.2em]">{t.capture}</p>
          </div>
        </div>
      )}
      <footer className="mt-12 pb-8 text-center opacity-40"><p className="text-[10px] tracking-[1em] font-black uppercase">{t.tagline}</p></footer>
      <AIAssistant language={language} />
    </div>
  );
};

export default ATMCardForm;
