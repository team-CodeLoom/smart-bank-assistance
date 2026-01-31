import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Camera, Upload, CheckCircle2, Volume2, VolumeX, AlertCircle, FileText, User, Home, Smartphone, RefreshCw, Trash2, X, Image as ImageIcon, Landmark, Calendar, DollarSign, Printer, ChevronLeft, CreditCard, MapPin, Users } from 'lucide-react';
import Header from './Header';
import AIAssistant from './AIAssistant';

interface KYCUpdateFormProps {
  language: string;
  setLanguage: (lang: string) => void;
  onBack: () => void;
}

const translations: Record<string, any> = {
  en: {
    title: "KYC Update Form",
    uploadTitle: "Upload Documents",
    uploadDesc: "Please upload your mandatory documents to auto-fill your KYC details.",
    formTitle: "Digital KYC Data Entry",
    autoFilled: "Auto-filled",
    submit: "Generate Filled Form",
    camera: "Camera",
    gallery: "Gallery",
    capture: "Capture Photo",
    selectSource: "Select Source",
    ocrScanning: "Scanning Documents...",
    ocrDesc: "Extracting your information using smart technology.",
    mandatory: "Mandatory",
    tagline: "Smart Bank Form Assistant",
    previewTitle: "Official KYC Draft",
    previewDesc: "Your details have been mapped to the Union Bank KYC Update form. Please print the form.",
    printBtn: "Print Form",
    backToEdit: "Back to Edit",
    sections: {
      account: "Account & Contact",
      personal: "Personal Information",
      address: "Address Details",
      identity: "Identity & Profession"
    },
    fields: {
      accountNumber: { label: "Account Number", help: "Please enter your 11-digit bank account number." },
      branchName: { label: "Branch Name", help: "Enter the name of your bank branch." },
      name: { label: "Full Name", help: "Enter your full name as printed on your documents." },
      mobile: { label: "Mobile Number", help: "Enter your 10-digit registered mobile number." },
      sex: { label: "Gender", help: "Please select your gender.", options: ["Male", "Female", "Other"] },
      dob: { label: "Date of Birth", help: "Enter your date of birth (DD-MM-YYYY)." },
      occupation: { 
        label: "Occupation", 
        help: "Choose your current occupation from the list.",
        options: ["Salaried", "Self-employed", "Business", "Professional", "Agriculture", "Student", "Retired", "Housewife", "Others"] 
      },
      nationality: { label: "Nationality", help: "Please select your nationality.", options: ["Indian", "Non-Resident Indian"] },
      income: { label: "Annual Income (₹ in lacs)", help: "Enter your approximate annual income in lacs." },
      father: { label: "Father's Name", help: "Enter your father's full name." },
      mother: { label: "Mother's Name", help: "Enter your mother's full name." },
      pan: { label: "PAN Card Number", help: "Enter your 10-digit PAN number." },
      houseNo: { label: "Flat No / Building", help: "Enter your house or flat number." },
      street: { label: "Road / Street Name", help: "Enter your street or locality name." },
      landmark: { label: "Landmark", help: "Enter a nearby well-known place." },
      city: { label: "City / Village", help: "Enter your city or village name." },
      state: { label: "State", help: "Enter your state name." },
      pincode: { label: "PIN Code", help: "Enter your 6-digit area PIN code." }
    },
    docs: {
      aadhaar: "Aadhaar Card",
      passbook: "Bank Passbook",
      photo: "Passport Photo"
    },
    validation: {
      required: "This field is required.",
      invalidMobile: "Invalid 10-digit mobile number.",
      allDocs: "Please upload all documents first."
    }
  },
  te: {
    title: "KYC అప్‌డేట్ ఫారమ్",
    uploadTitle: "పత్రాలను అప్‌లోడ్ చేయండి",
    uploadDesc: "మీ KYC వివరాలను ఆటో-ఫిల్ చేయడానికి దయచేసి పత్రాలను అప్‌లోడ్ చేయండి.",
    formTitle: "డిజిటల్ KYC డేటా ఎంట్రీ",
    autoFilled: "ఆటో-ఫిల్ చేయబడింది",
    submit: "నింపిన ఫారమ్‌ను రూపొందించండి",
    previewTitle: "రూపొందించిన KYC ఫారమ్",
    previewDesc: "మీ వివరాలు అధికారిక KYC రికార్డుకు మ్యాప్ చేయబడ్డాయి. దయచేసి ఫారమ్‌ను ప్రింట్ చేయండి.",
    printBtn: "ప్రింట్ చేయండి",
    backToEdit: "సవరించడానికి వెనుకకు",
    sections: {
      account: "ఖాతా & సంప్రదింపులు",
      personal: "వ్యక్తిగత సమాచారం",
      address: "చిరునామా వివరాలు",
      identity: "గుర్తింపు & వృత్తి"
    },
    fields: {
      accountNumber: { label: "ఖాతా సంఖ్య", help: "మీ 11 అంకెల బ్యాంక్ ఖాతా సంఖ్యను నమోదు చేయండి." },
      branchName: { label: "బ్రాంచ్ పేరు", help: "మీ బ్యాంక్ బ్రాంచ్ పేరును నమోదు చేయండి." },
      name: { label: "పూర్తి పేరు", help: "పత్రాల ప్రకారం మీ పూర్తి పేరును నమోదు చేయండి." },
      mobile: { label: "మొబైల్ సంఖ్య", help: "మీ 10 అంకెల మొబైల్ సంఖ్యను నమోదు చేయండి." },
      sex: { label: "లింగం", help: "మీ లింగాన్ని ఎంచుకోండి.", options: ["పురుషుడు", "స్త్రీ", "ఇతరులు"] },
      dob: { label: "పుట్టిన తేదీ", help: "మీ పుట్టిన తేదీని నమోదు చేయండి." },
      occupation: { 
        label: "వృత్తి", 
        help: "జాబితా నుండి మీ వృత్తిని ఎంచుకోండి.",
        options: ["ఉద్యోగి", "స్వయం ఉపాధి", "వ్యాపారం", "ప్రొఫెషనల్", "వ్యవసాయం", "విద్యార్థి", "రిటైర్డ్", "గృహిణి", "ఇతరులు"] 
      },
      nationality: { label: "జాతీయత", help: "మీ జాతీయతను ఎంచుకోండి.", options: ["భారతీయ", "భారాతీయేతర"] },
      income: { label: "వార్షిక ఆదాయం (లక్షలలో)", help: "మీ వార్షిక ఆదాయాన్ని లక్షలలో నమోదు చేయండి." },
      father: { label: "తండ్రి పేరు", help: "మీ తండ్రి పూర్తి పేరును నమోదు చేయండి." },
      mother: { label: "తల్లి పేరు", help: "మీ తల్లి పూర్తి పేరును నమోదు చేయండి." },
      pan: { label: "పాన్ కార్డ్ నంబర్", help: "మీ 10 అంకెల పాన్ నంబర్‌ను నమోదు చేయండి." },
      houseNo: { label: "ఇంటి నంబర్", help: "మీ ఇంటి నంబర్‌ను నమోదు చేయండి." },
      street: { label: "వీధి పేరు", help: "మీ వీధి పేరును నమోదు చేయండి." },
      landmark: { label: "గుర్తు", help: "దగ్గరలోని ప్రసిద్ధ ప్రదేశాన్ని నమోదు చేయండి." },
      city: { label: "నగరం / గ్రామం", help: "మీ నగరం లేదా గ్రామం పేరును నమోదు చేయండి." },
      state: { label: "రాష్ట్రం", help: "మీ రాష్ట్రం పేరును నమోదు చేయండి." },
      pincode: { label: "పిన్ కోడ్", help: "6 అంకెల పిన్ కోడ్‌ను నమోదు చేయండి." }
    }
  }
};

const InputWrapper = ({ id, label, help, children, isAutoFilled, speakingId, handleSpeak, t, errors }: any) => (
  <div className="relative group animate-in fade-in duration-500">
    <div className="flex items-center justify-between mb-2">
      <label htmlFor={id} className="text-sm font-bold text-slate-600 flex items-center gap-2">
        {label}
        {isAutoFilled && <span className="text-[9px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full uppercase tracking-tighter font-black ring-1 ring-blue-200">{t.autoFilled}</span>}
      </label>
      <button type="button" onClick={() => handleSpeak(help, id)} className={`p-1.5 rounded-lg transition-all shadow-sm ${speakingId === id ? 'bg-red-500 text-white' : 'bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600'}`}>
        {speakingId === id ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>
    </div>
    {children}
    {errors[id] && <p className="mt-1.5 text-xs text-red-500 font-bold flex items-center gap-1.5 animate-pulse"><AlertCircle className="w-3.5 h-3.5" /> {errors[id]}</p>}
  </div>
);

const SquareGrid = ({ text, count, className = "" }: { text: string, count: number, className?: string }) => {
  const chars = (text || "").toUpperCase().split('').slice(0, count);
  const grid = Array(count).fill('');
  chars.forEach((c, i) => grid[i] = c);
  
  return (
    <div className={`flex border-l border-t border-slate-900/40 ${className}`}>
      {grid.map((char, i) => (
        <div key={i} className="flex-1 aspect-square border-r border-b border-slate-900/40 flex items-center justify-center text-[9px] font-bold text-blue-900 bg-white">
          {char}
        </div>
      ))}
    </div>
  );
};

const KYCUpdateForm: React.FC<KYCUpdateFormProps> = ({ language, setLanguage, onBack }) => {
  const t = translations[language] || translations.en;
  const [uploads, setUploads] = useState<Record<string, string | null>>({ aadhaar: null, passbook: null, photo: null });
  const [formData, setFormData] = useState({
    accountNumber: '', branchName: '', name: '', mobile: '', sex: '', dob: '', 
    occupation: '', nationality: 'Indian', income: '', houseNo: '', landmark: '', 
    street: '', city: '', state: '', pincode: '', father: '', mother: '', pan: ''
  });
  const [autoFilledFields, setAutoFilledFields] = useState<string[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isOCRRunning, setIsOCRRunning] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPreview, setShowPreview] = useState(false);
  const [showSourceSelector, setShowSourceSelector] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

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

  const handleDelete = (doc: string) => setUploads(prev => ({ ...prev, [doc]: null }));

  useEffect(() => {
    const hasDocuments = uploads.aadhaar || uploads.passbook || uploads.photo;
    if (hasDocuments && !isOCRRunning && autoFilledFields.length === 0) {
      setIsOCRRunning(true);
      setTimeout(() => {
        setFormData(prev => ({
          ...prev,
          name: 'RAMA RAO PENMETSA',
          dob: '15-06-1985',
          sex: 'Male',
          city: 'HYDERABAD',
          state: 'TELANGANA',
          pincode: '500001',
          pan: 'ABCDE1234F',
          father: 'VENKATESHWARLU P',
          mother: 'LAKSHMI P',
          nationality: 'Indian'
        }));
        setAutoFilledFields(['name', 'dob', 'sex', 'city', 'state', 'pincode', 'pan', 'father', 'mother', 'nationality']);
        setIsOCRRunning(false);
      }, 2000);
    }
  }, [uploads, isOCRRunning, autoFilledFields]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const mandatory = ['accountNumber', 'name', 'mobile', 'dob', 'pan', 'houseNo', 'city', 'pincode', 'occupation'];
    mandatory.forEach(f => {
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

          <div className="bg-white shadow-2xl border border-slate-200 relative mx-auto mb-12 p-[50px] font-sans text-[11px] text-slate-900" style={{ width: '100%', maxWidth: '800px' }}>
             <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                   <Landmark className="w-12 h-12 text-slate-900" />
                   <div>
                      <h3 className="font-bold text-[13px] uppercase">Union Bank of India</h3>
                      <p className="font-bold text-[11px] uppercase tracking-wide">Data Updation Form Under KYC Compliance</p>
                   </div>
                </div>
                <p className="font-bold border-b border-slate-900">Annexure III</p>
             </div>

             <div className="space-y-3 mb-6 border-b pb-4">
                <p>Name: <span className="font-bold text-blue-900 ml-2">{formData.name}</span></p>
                <p>Address: <span className="font-bold text-blue-900 ml-2">{formData.houseNo} {formData.street} {formData.city}</span></p>
                <div className="flex gap-10">
                   <div className="flex items-center gap-1">Account No: <SquareGrid text={formData.accountNumber} count={11} className="w-32 h-5" /></div>
                   <p>Branch: <span className="font-bold border-b border-slate-400 min-w-[100px] inline-block">{formData.branchName}</span></p>
                </div>
             </div>

             <div className="border border-slate-900 p-4 space-y-4">
                <p className="font-bold underline">Mailing address to be updated:</p>
                
                <div className="grid grid-cols-1 gap-2">
                   <div className="flex items-center gap-2">Flat No/ Bldg/ Soc: <SquareGrid text={formData.houseNo} count={35} className="flex-1 h-5" /></div>
                   <div className="flex items-center gap-2">Road/Street Name: <SquareGrid text={formData.street} count={35} className="flex-1 h-5" /></div>
                   <div className="flex items-center gap-2">Landmark: <SquareGrid text={formData.landmark} count={35} className="flex-1 h-5" /></div>
                   <div className="flex items-center gap-2">City/Village: <SquareGrid text={formData.city} count={35} className="flex-1 h-5" /></div>
                   <div className="flex items-center gap-2">State: <SquareGrid text={formData.state} count={35} className="flex-1 h-5" /></div>
                   <div className="flex items-center gap-2">PIN Code: <SquareGrid text={formData.pincode} count={6} className="w-24 h-5" /></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="flex items-center gap-2">Mobile Number: <SquareGrid text={formData.mobile} count={10} className="w-32 h-5" /></div>
                   <div className="flex items-center gap-2">PAN Card No: <SquareGrid text={formData.pan} count={10} className="w-32 h-5" /></div>
                </div>

                <div className="space-y-2">
                   <div className="flex items-center gap-2">Father's Name: <SquareGrid text={formData.father} count={35} className="flex-1 h-5" /></div>
                   <div className="flex items-center gap-2">Mother's Name: <SquareGrid text={formData.mother} count={35} className="flex-1 h-5" /></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="flex items-center gap-2">Date of Birth: <SquareGrid text={formData.dob.replace(/-/g, '')} count={8} className="w-24 h-5" /></div>
                   <p>Nationality: <span className="font-bold text-blue-900">{formData.nationality}</span></p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <p>Annual Income: <span className="font-bold border-b border-slate-900 px-2 min-w-[80px] inline-block">{formData.income} Lacs</span></p>
                   <p>Occupation: <span className="font-bold text-blue-900">{formData.occupation}</span></p>
                </div>
             </div>

             <div className="mt-10 flex justify-between items-end border-t border-slate-300 pt-10">
                <div className="space-y-3">
                   <p>Place: <span className="font-bold border-b border-slate-400 px-2 min-w-[100px] inline-block">{formData.city}</span></p>
                   <p>Date: <span className="font-bold border-b border-slate-400 px-2 min-w-[100px] inline-block">{new Date().toLocaleDateString()}</span></p>
                </div>
                <div className="w-24 h-28 border border-slate-400 flex items-center justify-center p-1 bg-slate-50">
                   {uploads.photo ? <img src={uploads.photo} className="w-full h-full object-cover" /> : <p className="text-[9px] font-bold text-center">Affix Photo</p>}
                </div>
                <div className="flex flex-col items-center">
                   <div className="w-40 h-14 border border-slate-300 border-dashed mb-1"></div>
                   <p className="text-[9px] font-bold uppercase">(Signature of Applicant)</p>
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
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 z-10">
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight shimmer-text mb-4">{t.title}</h1>
          <p className="text-lg text-slate-500 font-semibold">{t.uploadDesc}</p>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          {Object.entries(t.docs).map(([key, label]: any) => (
            <div key={key} className={`relative p-6 rounded-[32px] border-2 transition-all flex flex-col items-center justify-center gap-4 h-64 ${uploads[key] ? 'bg-white border-green-500 shadow-lg' : 'bg-white border-dashed border-slate-200 hover:border-blue-400'}`}>
              {uploads[key] ? (
                <>
                  <img src={uploads[key] as string} className="absolute inset-0 w-full h-full object-cover rounded-[30px]" />
                  <button onClick={() => handleDelete(key)} className="absolute top-4 right-4 p-2.5 bg-red-500 text-white rounded-full shadow-lg hover:scale-110 transition-all"><Trash2 className="w-4 h-4" /></button>
                </>
              ) : (
                <button onClick={() => setShowSourceSelector(key)} className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">{key === 'photo' ? <Camera className="w-8 h-8" /> : <FileText className="w-8 h-8" />}</div>
                  <p className="font-bold text-slate-800">{label}</p>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{t.mandatory}</p>
                </button>
              )}
            </div>
          ))}
        </section>

        <form onSubmit={handleSubmit} className="bg-white/90 backdrop-blur-2xl border-2 border-slate-100 rounded-[48px] p-8 md:p-12 shadow-2xl space-y-12">
          
          {/* Section: Account & Contact */}
          <section>
            <div className="flex items-center gap-3 mb-8 border-b pb-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600"><Smartphone className="w-5 h-5" /></div>
              <h3 className="text-xl font-black text-slate-800">{t.sections.account}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <InputWrapper id="accountNumber" label={t.fields.accountNumber.label} help={t.fields.accountNumber.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <input value={formData.accountNumber} onChange={e => setFormData({...formData, accountNumber: e.target.value.replace(/\D/g, '')})} maxLength={11} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" placeholder="11-digit A/c No" />
              </InputWrapper>
              <InputWrapper id="branchName" label={t.fields.branchName.label} help={t.fields.branchName.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <input value={formData.branchName} onChange={e => setFormData({...formData, branchName: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" placeholder="Home Branch" />
              </InputWrapper>
              <InputWrapper id="mobile" label={t.fields.mobile.label} help={t.fields.mobile.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <input value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value.replace(/\D/g, '')})} maxLength={10} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" placeholder="10-digit Mobile" />
              </InputWrapper>
            </div>
          </section>

          {/* Section: Personal Information */}
          <section>
            <div className="flex items-center gap-3 mb-8 border-b pb-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600"><User className="w-5 h-5" /></div>
              <h3 className="text-xl font-black text-slate-800">{t.sections.personal}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <InputWrapper id="name" label={t.fields.name.label} help={t.fields.name.help} isAutoFilled={autoFilledFields.includes('name')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" />
              </InputWrapper>
              <InputWrapper id="father" label={t.fields.father.label} help={t.fields.father.help} isAutoFilled={autoFilledFields.includes('father')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <input value={formData.father} onChange={e => setFormData({...formData, father: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" />
              </InputWrapper>
              <InputWrapper id="mother" label={t.fields.mother.label} help={t.fields.mother.help} isAutoFilled={autoFilledFields.includes('mother')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <input value={formData.mother} onChange={e => setFormData({...formData, mother: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" />
              </InputWrapper>
              <div className="grid grid-cols-2 gap-4">
                <InputWrapper id="dob" label={t.fields.dob.label} help={t.fields.dob.help} isAutoFilled={autoFilledFields.includes('dob')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                  <input value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" placeholder="DD-MM-YYYY" />
                </InputWrapper>
                <InputWrapper id="sex" label={t.fields.sex.label} help={t.fields.sex.help} isAutoFilled={autoFilledFields.includes('sex')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                  <select value={formData.sex} onChange={e => setFormData({...formData, sex: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg appearance-none">
                    <option value="">Select</option>
                    {t.fields.sex.options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </InputWrapper>
              </div>
            </div>
          </section>

          {/* Section: Identity & Profession */}
          <section>
            <div className="flex items-center gap-3 mb-8 border-b pb-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600"><CreditCard className="w-5 h-5" /></div>
              <h3 className="text-xl font-black text-slate-800">{t.sections.identity}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <InputWrapper id="pan" label={t.fields.pan.label} help={t.fields.pan.help} isAutoFilled={autoFilledFields.includes('pan')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <input value={formData.pan} onChange={e => setFormData({...formData, pan: e.target.value.toUpperCase()})} maxLength={10} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg uppercase" placeholder="ABCDE1234F" />
              </InputWrapper>
              <InputWrapper id="nationality" label={t.fields.nationality.label} help={t.fields.nationality.help} isAutoFilled={autoFilledFields.includes('nationality')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <select value={formData.nationality} onChange={e => setFormData({...formData, nationality: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg appearance-none">
                  {t.fields.nationality.options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </InputWrapper>
              <InputWrapper id="occupation" label={t.fields.occupation.label} help={t.fields.occupation.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <select value={formData.occupation} onChange={e => setFormData({...formData, occupation: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg appearance-none">
                  <option value="">Select Occupation</option>
                  {t.fields.occupation.options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </InputWrapper>
              <InputWrapper id="income" label={t.fields.income.label} help={t.fields.income.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <div className="relative">
                  <input value={formData.income} onChange={e => setFormData({...formData, income: e.target.value.replace(/[^\d.]/g, '')})} className="w-full px-10 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" placeholder="0.00" />
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
              </InputWrapper>
            </div>
          </section>

          {/* Section: Address Details */}
          <section>
            <div className="flex items-center gap-3 mb-8 border-b pb-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600"><MapPin className="w-5 h-5" /></div>
              <h3 className="text-xl font-black text-slate-800">{t.sections.address}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <InputWrapper id="houseNo" label={t.fields.houseNo.label} help={t.fields.houseNo.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <input value={formData.houseNo} onChange={e => setFormData({...formData, houseNo: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" />
              </InputWrapper>
              <InputWrapper id="street" label={t.fields.street.label} help={t.fields.street.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <input value={formData.street} onChange={e => setFormData({...formData, street: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" />
              </InputWrapper>
              <InputWrapper id="city" label={t.fields.city.label} help={t.fields.city.help} isAutoFilled={autoFilledFields.includes('city')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                <input value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" />
              </InputWrapper>
              <div className="grid grid-cols-2 gap-4">
                <InputWrapper id="state" label={t.fields.state.label} help={t.fields.state.help} isAutoFilled={autoFilledFields.includes('state')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                  <input value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" />
                </InputWrapper>
                <InputWrapper id="pincode" label={t.fields.pincode.label} help={t.fields.pincode.help} isAutoFilled={autoFilledFields.includes('pincode')} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                  <input value={formData.pincode} onChange={e => setFormData({...formData, pincode: e.target.value.replace(/\D/g, '')})} maxLength={6} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" placeholder="6-digit" />
                </InputWrapper>
              </div>
              <div className="md:col-span-2">
                <InputWrapper id="landmark" label={t.fields.landmark.label} help={t.fields.landmark.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
                  <input value={formData.landmark} onChange={e => setFormData({...formData, landmark: e.target.value})} className="w-full px-6 py-4 rounded-2xl border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-lg" placeholder="Nearby famous spot" />
                </InputWrapper>
              </div>
            </div>
          </section>

          <button type="submit" className="w-full py-8 bg-slate-900 text-white rounded-[32px] font-black text-2xl hover:bg-blue-600 transition-all shadow-xl hover:shadow-blue-500/20 active:scale-95">{t.submit}</button>
        </form>
      </main>

      {showSourceSelector && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[110] p-4">
          <div className="bg-white rounded-[48px] p-10 relative max-w-sm w-full">
             <button onClick={() => setShowSourceSelector(null)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600"><X /></button>
             <h3 className="text-xl font-black mb-8 text-center">{t.selectSource}</h3>
             <button onClick={() => startCamera(showSourceSelector)} className="w-full flex items-center gap-4 p-6 bg-blue-50 rounded-3xl font-bold mb-4 hover:bg-blue-100 transition-colors"><Camera /> {t.camera}</button>
             <p className="text-center text-xs text-slate-400 font-bold uppercase tracking-widest">or</p>
             <div className="mt-4 flex flex-col items-center p-6 border-2 border-dashed rounded-3xl border-slate-200">
                <ImageIcon className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-sm font-bold text-slate-500">Pick from gallery</p>
             </div>
          </div>
        </div>
      )}
      
      {showCamera && (
        <div className="fixed inset-0 bg-black z-[120] flex flex-col animate-in fade-in duration-300">
          <div className="p-6 flex justify-between text-white bg-gradient-to-b from-black/80 to-transparent">
            <h4 className="font-bold">{t.docs[showCamera]}</h4>
            <button onClick={() => setShowCamera(null)} className="p-2 bg-white/10 rounded-full"><X/></button>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-hidden"><video ref={videoRef} autoPlay className="w-full h-full object-cover" /></div>
          <div className="p-12 bg-gradient-to-t from-black/80 to-transparent flex flex-col items-center gap-6">
            <button onClick={capturePhoto} className="w-20 h-20 rounded-full bg-white border-[8px] border-white/20 flex items-center justify-center shadow-2xl active:scale-90 transition-all"><div className="w-14 h-14 rounded-full bg-slate-900" /></button>
            <p className="text-white font-black tracking-widest text-xs uppercase">{t.capture}</p>
          </div>
        </div>
      )}
      
      <AIAssistant language={language} />
    </div>
  );
};

export default KYCUpdateForm;