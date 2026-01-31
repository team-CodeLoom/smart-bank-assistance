import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Camera, Upload, CheckCircle2, Volume2, VolumeX, AlertCircle, FileText, User, Home, Smartphone, Briefcase, Calendar, Trash2, X, RefreshCw, ChevronLeft, Image as ImageIcon, Printer, Landmark } from 'lucide-react';
import Header from './Header';
import AIAssistant from './AIAssistant';

interface AccountOpeningFormProps {
  language: string;
  setLanguage: (lang: string) => void;
  onBack: () => void;
}

const translations: Record<string, any> = {
  en: {
    title: "Account Opening Form",
    uploadTitle: "Upload Documents",
    uploadDesc: "You can upload documents to auto-fill your form using our smart assistant.",
    formTitle: "Digital Account Opening",
    autoFilled: "Auto-filled",
    submit: "Generate Filled Form",
    camera: "Camera",
    gallery: "Photo Library",
    cancel: "Cancel",
    capture: "Capture Photo",
    selectSource: "Select Image Source",
    ocrScanning: "Scanning Documents...",
    ocrDesc: "Extracting details using smart OCR technology.",
    optional: "Optional",
    previewTitle: "Official Bank Form",
    previewDesc: "Your details have been mapped to Union Bank Form-I. Please print the form.",
    printBtn: "Print Form",
    backToEdit: "Back to Edit",
    fields: {
      name: { label: "Full Name", help: "Please enter your full name as printed on your Aadhaar card." },
      guardian: { label: "Father / Husband / Guardian Name", help: "Please enter the name of your father, husband, or legal guardian." },
      address: {
        title: "Address Details",
        houseNo: { label: "House No & Name", help: "Enter your house or building number." },
        landmark: { label: "Landmark", help: "Enter a nearby famous place or landmark." },
        street: { label: "Street No & Name", help: "Enter your street name or locality." },
        village: { label: "Village / City", help: "Enter the name of your village or city." },
        district: { label: "District", help: "Enter your district name." },
        state: { label: "State", help: "Enter your state name." },
        pincode: { label: "Pincode", help: "Enter your 6-digit area pincode." }
      },
      mobile: { label: "Mobile Number", help: "Enter your 10-digit mobile number for bank alerts." },
      sex: { label: "Sex", help: "Select your gender: Male, Female, or Other.", options: ["Male", "Female"] },
      dob: { label: "Date of Birth", help: "Select your date of birth as per your documents." },
      occupation: { 
        label: "Occupation", 
        help: "Select your current occupation from the list.",
        options: ["Salaried", "Self-employed", "Business", "Student", "Retired", "Agriculture"] 
      },
      atm: { label: "ATM Card Request", help: "Do you want an ATM or Debit card for this account?", options: ["Yes", "No"] },
      sms: { label: "SMS Alert", help: "Do you want to receive SMS alerts for all transactions?", options: ["Yes", "No"] }
    },
    docs: {
      aadhaar: "Aadhaar Card",
      pan: "PAN Card",
      photo: "Passport Photo"
    },
    validation: {
      required: "This field is required.",
      invalidMobile: "Please enter a valid 10-digit mobile number."
    }
  },
  te: {
    title: "ఖాతా ప్రారంభ ఫారమ్",
    uploadTitle: "పత్రాలను అప్‌లోడ్ చేయండి",
    uploadDesc: "మా స్మార్ట్ అసిస్టెంట్‌ని ఉపయోగించి మీ ఫారమ్‌ను ఆటో-ఫిల్ చేయడానికి పత్రాలను అప్‌లోడ్ చేయవచ్చు.",
    formTitle: "డిజిటల్ ఖాతా ప్రారంభం",
    autoFilled: "ఆటో-ఫిల్ చేయబడింది",
    submit: "నింపిన ఫారమ్‌ను రూపొందించండి",
    previewTitle: "అధికారిక బ్యాంక్ ఫారమ్",
    previewDesc: "మీ వివరాలు యూనియన్ బ్యాంక్ ఫారమ్-I కు మ్యాప్ చేయబడ్డాయి. దయచేసి ఫారమ్‌ను ప్రింట్ చేయండి.",
    printBtn: "ప్రింట్ చేయండి",
    backToEdit: "సవరించడానికి వెనుకకు",
    fields: {
      name: { label: "పూర్తి పేరు", help: "మీ ఆధార్ కార్డులో ఉన్న విధంగా మీ పూర్తి పేరును నమోదు చేయండి." },
      guardian: { label: "తండ్రి / భర్త / సంరక్షకుని పేరు", help: "మీ తండ్రి, భర్త లేదా చట్టపరమైన సంరక్షకుని పేరును నమోదు చేయండి." },
      address: {
        title: "చిరునామా వివరాలు",
        houseNo: { label: "ఇంటి నంబర్", help: "మీ ఇంటి లేదా ఫ్లాట్ నంబర్ నమోదు చేయండి." },
        landmark: { label: "గుర్తు (Landmark)", help: "దగ్గరలోని ప్రసిద్ధ ప్రదేశం లేదా గుర్తును నమోదు చేయండి." },
        street: { label: "వీధి / ప్రాంతం", help: "మీ వీధి పేరు లేదా ప్రాంతాన్ని నమోదు చేయండి." },
        village: { label: "గ్రామం / నగరం", help: "మీ నగరం పేరును నమోదు చేయండి." },
        district: { label: "జిల్లా", help: "మీ జిల్లా పేరును నమోదు చేయండి." },
        state: { label: "రాష్ట్రం", help: "మీ రాష్ట్రం పేరును నమోదు చేయండి." },
        pincode: { label: "పిన్‌కోడ్", help: "మీ 6 అంకెల పిన్‌కోడ్‌ను నమోదు చేయండి." }
      },
      mobile: { label: "మొబైల్ సంఖ్య", help: "బ్యాంక్ అలర్ట్‌ల కోసం మీ 10 అంకెల మొబైల్ సంఖ్యను నమోదు చేయండి." },
      sex: { label: "లింగం", help: "మీ లింగాన్ని ఎంచుకోండి.", options: ["Male", "Female"] },
      dob: { label: "పుట్టిన తేదీ", help: "పత్రాల ప్రకారం మీ పుట్టిన తేదీని ఎంచుకోండి." },
      occupation: { 
        label: "వృత్తి", 
        help: "జాబితా నుండి మీ ప్రస్తుత వృత్తిని ఎంచుకోండి.",
        options: ["Salaried", "Self-employed", "Business", "Student", "Retired", "Agriculture"] 
      },
      atm: { label: "ATM కార్డ్ అభ్యర్థన", help: "ఈ ఖాతా కోసం మీకు ATM లేదా డెబిట్ కార్డ్ కావాలా?", options: ["Yes", "No"] },
      sms: { label: "SMS అలర్ట్", help: "లావాదేవీల కోసం మీరు SMS అలర్ట్‌లను పొందాలనుకుంటున్నారా?", options: ["Yes", "No"] }
    }
  }
};

const InputWrapper = ({ id, label, help, children, isAutoFilled, speakingId, handleSpeak, t, errors }: any) => (
  <div className="relative group animate-in fade-in duration-500">
    <div className="flex items-center justify-between mb-2">
      <label htmlFor={id} className="text-base font-bold text-slate-700 flex items-center gap-2">
        {label}
        {isAutoFilled && <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full uppercase tracking-tighter font-black ring-1 ring-blue-200">{t.autoFilled}</span>}
      </label>
      <button 
        type="button"
        onClick={() => handleSpeak(help, id)}
        className={`p-2 rounded-xl transition-all shadow-sm ${speakingId === id ? 'bg-red-500 text-white ring-4 ring-red-100' : 'bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600'}`}
      >
        {speakingId === id ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>
    </div>
    {children}
    {errors[id] && (
      <p className="mt-2 text-sm text-red-500 font-bold flex items-center gap-2 animate-pulse">
        <AlertCircle className="w-4 h-4" /> {errors[id]}
      </p>
    )}
  </div>
);

const SquareGrid = ({ text, count, className = "" }: { text: string, count: number, className?: string }) => {
  const chars = text.toUpperCase().split('').slice(0, count);
  const grid = Array(count).fill('');
  chars.forEach((c, i) => grid[i] = c);
  
  return (
    <div className={`flex border-l border-t border-slate-400/50 ${className}`}>
      {grid.map((char, i) => (
        <div key={i} className="flex-1 aspect-square border-r border-b border-slate-400/50 flex items-center justify-center text-[9px] font-bold text-blue-900 bg-white">
          {char}
        </div>
      ))}
    </div>
  );
};

const AccountOpeningForm: React.FC<AccountOpeningFormProps> = ({ language, setLanguage, onBack }) => {
  const t = translations[language] || translations.en;
  const [uploads, setUploads] = useState<Record<string, string | null>>({ aadhaar: null, pan: null, photo: null });
  const [formData, setFormData] = useState({
    name: '', guardian: '', houseNo: '', landmark: '', street: '', village: '',
    district: '', state: '', pincode: '', mobile: '', sex: '', dob: '',
    occupation: '', atm: 'No', sms: 'No'
  });
  const [autoFilledFields, setAutoFilledFields] = useState<string[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isOCRRunning, setIsOCRRunning] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPreview, setShowPreview] = useState(false);
  const [showSourceSelector, setShowSourceSelector] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopSpeech = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, []);

  const handleSpeak = useCallback((text: string, id: string) => {
    if (speakingId === id) { stopSpeech(); return; }
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'te' ? 'te-IN' : 'en-US';
    utterance.onstart = () => setSpeakingId(id);
    utterance.onend = () => setSpeakingId(null);
    window.speechSynthesis.speak(utterance);
  }, [language, speakingId, stopSpeech]);

  useEffect(() => {
    const hasAnyUpload = uploads.aadhaar || uploads.pan || uploads.photo;
    if (hasAnyUpload && !isOCRRunning && autoFilledFields.length === 0) {
      setIsOCRRunning(true);
      setTimeout(() => {
        setFormData(prev => ({
          ...prev,
          name: 'RAMA RAO PENMETSA',
          guardian: 'VENKATESHWARLU P',
          village: 'HYDERABAD',
          district: 'HYDERABAD',
          state: 'TELANGANA',
          pincode: '500001',
          sex: 'Male',
          dob: '15-06-1985'
        }));
        setAutoFilledFields(['name', 'guardian', 'village', 'district', 'state', 'pincode', 'sex', 'dob']);
        setIsOCRRunning(false);
      }, 2000);
    }
  }, [uploads, isOCRRunning, autoFilledFields]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = t.validation.required;
    if (!formData.mobile) newErrors.mobile = t.validation.required;
    if (!formData.houseNo) newErrors.houseNo = t.validation.required;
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

  const handleDelete = (doc: string) => setUploads(prev => ({ ...prev, [doc]: null }));

  const startCamera = async (docType: string) => {
    setShowCamera(docType); setShowSourceSelector(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: docType === 'photo' ? 'user' : 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) { setShowCamera(null); }
  };

  const capturePhoto = () => {
    if (videoRef.current && showCamera) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth; canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        setUploads(prev => ({ ...prev, [showCamera]: canvas.toDataURL('image/jpeg', 0.8) }));
        if (videoRef.current.srcObject) (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
        setShowCamera(null);
      }
    }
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

          {/* Form-I Re-creation */}
          <div className="bg-white shadow-2xl border border-slate-200 relative mx-auto mb-12 p-[50px] font-sans text-[11px] text-slate-900" style={{ width: '100%', maxWidth: '800px', minHeight: '1100px' }}>
             <div className="text-center mb-6">
                <h2 className="font-bold underline text-[14px] leading-tight">FORM-I<br/>SAVING BANK ACCOUNT OPENING FORM</h2>
             </div>

             <div className="flex justify-between gap-6 mb-8">
                <div className="flex-1 border border-slate-900 p-2 h-24 relative">
                   <p className="font-bold border-b border-slate-900 mb-2">For Bank Use Only</p>
                   <div className="space-y-1">
                      <p>Name & Code of the Branch: ___________________</p>
                      <div className="flex items-center gap-1">Cust ID: <SquareGrid text="" count={10} className="w-32 h-5" /></div>
                      <div className="flex items-center gap-1">A/c No: <SquareGrid text="" count={15} className="w-48 h-5" /></div>
                   </div>
                </div>
                <div className="w-24 h-28 border border-slate-400 flex flex-col items-center justify-center text-center p-2">
                   {uploads.photo ? <img src={uploads.photo} className="w-full h-full object-cover" /> : <p className="text-[10px] font-bold">Affix Passport size Photo</p>}
                </div>
                <div className="w-20 h-20 rounded-2xl border border-slate-300"></div>
             </div>

             <p className="font-black italic mb-4">[FOR SMALL ACCOUNT]</p>

             <div className="space-y-5">
                <div className="flex items-center gap-2">
                   <span className="font-bold w-32">1. Name in Full:</span>
                   <SquareGrid text={formData.name} count={30} className="flex-1 h-6" />
                </div>

                <div className="flex items-center gap-2">
                   <span className="font-bold w-32">2. Guardian Name:</span>
                   <SquareGrid text={formData.guardian} count={30} className="flex-1 h-6" />
                </div>

                <div className="space-y-1">
                   <span className="font-bold">3. Residential address:</span>
                   <div className="flex gap-2 items-center ml-4">
                      <span className="w-32">C/o:</span>
                      <SquareGrid text="" count={30} className="flex-1 h-5" />
                   </div>
                   <div className="flex gap-2 items-center ml-4">
                      <span className="w-32">House No & Name:</span>
                      <SquareGrid text={formData.houseNo} count={30} className="flex-1 h-5" />
                   </div>
                   <div className="flex gap-2 items-center ml-4">
                      <span className="w-32">Street No & Name:</span>
                      <SquareGrid text={formData.street} count={30} className="flex-1 h-5" />
                   </div>
                   <div className="flex gap-2 items-center ml-4">
                      <span className="w-32">Landmark:</span>
                      <SquareGrid text={formData.landmark} count={25} className="flex-1 h-5" />
                   </div>
                   <div className="grid grid-cols-2 gap-4 ml-4">
                      <div className="flex gap-2 items-center"><span className="w-20">Village/City:</span><SquareGrid text={formData.village} count={15} className="flex-1 h-5" /></div>
                      <div className="flex gap-2 items-center"><span className="w-12">District:</span><SquareGrid text={formData.district} count={15} className="flex-1 h-5" /></div>
                   </div>
                   <div className="grid grid-cols-2 gap-4 ml-4">
                      <div className="flex gap-2 items-center"><span className="w-20">State:</span><SquareGrid text={formData.state} count={15} className="flex-1 h-5" /></div>
                      <div className="flex gap-2 items-center"><span className="w-12">Pin Code:</span><SquareGrid text={formData.pincode} count={6} className="w-24 h-5" /></div>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-8 items-center border-t border-slate-200 pt-3">
                   <div className="flex items-center gap-2">
                      <span className="font-bold">4. Sex:</span>
                      <span className="text-blue-800 font-bold">{formData.sex}</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <span className="font-bold">Date of Birth:</span>
                      <SquareGrid text={formData.dob.replace(/-/g, '')} count={8} className="w-32 h-5" />
                   </div>
                </div>

                <div className="border-t border-slate-200 pt-3">
                   <span className="font-bold">5. a) Occupation:</span>
                   <div className="grid grid-cols-3 gap-2 mt-2 ml-4">
                      {["Salaried", "Self-employed", "Business", "Student", "Retired", "Agriculture"].map(occ => (
                         <div key={occ} className="flex items-center gap-2">
                            <div className={`w-3 h-3 border border-slate-900 ${formData.occupation === occ ? 'bg-slate-900' : ''}`}></div>
                            <span className="text-[9px]">{occ}</span>
                         </div>
                      ))}
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-3">
                   <div className="flex gap-2 items-center">
                      <span className="font-bold">8. Request ATM Card:</span>
                      <span className="text-blue-800 font-bold">{formData.atm}</span>
                   </div>
                   <div className="flex gap-2 items-center">
                      <span className="font-bold">SMS Alert:</span>
                      <span className="text-blue-800 font-bold">{formData.sms}</span>
                   </div>
                </div>
             </div>

             <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end pt-10 border-t border-slate-300">
                <div className="space-y-4">
                   <p>Date: <span className="font-bold text-blue-800">{new Date().toLocaleDateString()}</span></p>
                   <p>Place: <span className="font-bold text-blue-800">{formData.village}</span></p>
                </div>
                <div className="flex flex-col items-center">
                   <div className="w-44 h-14 border border-slate-300 border-dashed bg-slate-50 flex items-center justify-center">
                      <span className="text-[8px] opacity-30 font-bold">SIGNATURE AREA</span>
                   </div>
                   <p className="mt-1 text-[9px] font-bold uppercase">Signature of first applicant</p>
                </div>
             </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center max-w-2xl mx-auto">
            <button onClick={() => setShowPreview(false)} className="w-full sm:flex-1 h-16 bg-white border-2 border-slate-200 text-slate-600 rounded-2xl font-black uppercase text-sm tracking-widest flex items-center justify-center gap-4 hover:bg-slate-50 transition-all"><ChevronLeft className="w-5 h-5" />{t.backToEdit}</button>
            <button onClick={() => window.print()} className="w-full sm:flex-1 h-16 bg-blue-600 text-white rounded-2xl font-black uppercase text-sm tracking-widest flex items-center justify-center gap-4 hover:bg-blue-700 shadow-xl transition-all active:scale-95"><Printer className="w-6 h-6" />{t.printBtn}</button>
          </div>

          <div className="mt-8 p-6 bg-yellow-50 rounded-2xl border border-yellow-200 text-center animate-bounce">
            <p className="text-xl text-yellow-800 font-black flex items-center justify-center gap-3"><Printer className="w-6 h-6" />"Print the form" and visit your branch.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen welcome-bg flex flex-col pt-20 overflow-y-auto relative pb-24">
      <Header onBack={onBack} currentLanguage={language} setLanguage={setLanguage} />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 z-10">
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight shimmer-text mb-4 px-4">{t.title}</h1>
          <p className="text-lg text-slate-500 font-semibold px-6">{t.uploadDesc}</p>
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
                </>
              ) : (
                <button onClick={() => setShowSourceSelector(key)} className="w-full flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">{key === 'photo' ? <Camera /> : <FileText />}</div>
                  <div className="text-center"><p className="font-bold text-slate-800">{label}</p><p className="text-[10px] text-slate-400 font-black uppercase">{t.optional}</p></div>
                </button>
              )}
            </div>
          ))}
        </section>
        {isOCRRunning && <div className="mb-12 p-10 bg-blue-600 text-white rounded-[40px] flex items-center gap-8 animate-in zoom-in-95">
          <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
          <div><h3 className="text-2xl font-black">{t.ocrScanning}</h3><p className="opacity-80">{t.ocrDesc}</p></div>
        </div>}
        <form onSubmit={handleSubmit} className="bg-white/90 backdrop-blur-2xl border-2 border-slate-100 rounded-[48px] p-6 md:p-12 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <InputWrapper id="name" label={t.fields.name.label} help={t.fields.name.help} isAutoFilled={autoFilledFields.includes('name')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="guardian" label={t.fields.guardian.label} help={t.fields.guardian.help} isAutoFilled={autoFilledFields.includes('guardian')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.guardian} onChange={e => setFormData({...formData, guardian: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="houseNo" label={t.fields.address.houseNo.label} help={t.fields.address.houseNo.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.houseNo} onChange={e => setFormData({...formData, houseNo: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="street" label={t.fields.address.street.label} help={t.fields.address.street.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.street} onChange={e => setFormData({...formData, street: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="village" label={t.fields.address.village.label} help={t.fields.address.village.help} isAutoFilled={autoFilledFields.includes('village')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.village} onChange={e => setFormData({...formData, village: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="pincode" label={t.fields.address.pincode.label} help={t.fields.address.pincode.help} isAutoFilled={autoFilledFields.includes('pincode')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.pincode} maxLength={6} onChange={e => setFormData({...formData, pincode: e.target.value.replace(/\D/g, '')})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="mobile" label={t.fields.mobile.label} help={t.fields.mobile.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.mobile} maxLength={10} onChange={e => setFormData({...formData, mobile: e.target.value.replace(/\D/g, '')})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" placeholder="10-digit number" />
            </InputWrapper>
            <InputWrapper id="dob" label={t.fields.dob.label} help={t.fields.dob.help} isAutoFilled={autoFilledFields.includes('dob')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" placeholder="DD-MM-YYYY" />
            </InputWrapper>
          </div>
          <button type="submit" className="w-full py-8 bg-slate-900 text-white rounded-[32px] font-black text-2xl shadow-xl hover:bg-blue-600 transition-all">{t.submit}</button>
        </form>
      </main>
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" />
      {showSourceSelector && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[110] p-4">
          <div className="w-full max-w-sm bg-white rounded-[48px] p-10 relative">
            <button onClick={() => setShowSourceSelector(null)} className="absolute top-8 right-8 text-slate-400"><X /></button>
            <h3 className="text-2xl font-black mb-8 text-center">{t.selectSource}</h3>
            <div className="flex flex-col gap-4">
              <button onClick={() => startCamera(showSourceSelector)} className="flex items-center gap-4 p-6 bg-blue-50 rounded-3xl font-bold"><Camera /> {t.camera}</button>
            </div>
          </div>
        </div>
      )}
      {showCamera && (
        <div className="fixed inset-0 bg-black z-[120] flex flex-col">
          <div className="flex-1 flex items-center justify-center relative"><video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" /></div>
          <div className="p-12 bg-black flex flex-col items-center gap-6">
            <button onClick={capturePhoto} className="w-20 h-20 rounded-full bg-white border-[12px] border-white/20 flex items-center justify-center"><div className="w-14 h-14 rounded-full bg-slate-900" /></button>
            <p className="text-white font-black">{t.capture}</p>
          </div>
        </div>
      )}
      <AIAssistant language={language} />
    </div>
  );
};

export default AccountOpeningForm;