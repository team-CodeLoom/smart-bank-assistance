import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Camera, Upload, CheckCircle2, Volume2, VolumeX, AlertCircle, FileText, Home, Smartphone, RefreshCw, Trash2, X, Image as ImageIcon, BookOpen, User, Landmark, Globe, Printer, ChevronLeft } from 'lucide-react';
import Header from './Header';
import AIAssistant from './AIAssistant';

interface ChequeBookRequestFormProps {
  language: string;
  setLanguage: (lang: string) => void;
  onBack: () => void;
}

const translations: Record<string, any> = {
  en: {
    title: "Cheque Book Request",
    uploadTitle: "Upload Documents",
    uploadDesc: "Please upload your mandatory documents to auto-fill your details.",
    formTitle: "Digital Cheque Request",
    autoFilled: "Auto-filled",
    submit: "Generate Filled Form",
    camera: "Camera",
    gallery: "Gallery",
    capture: "Capture Photo",
    selectSource: "Select Image Source",
    ocrScanning: "Scanning Documents...",
    ocrDesc: "Using smart OCR technology to extract your account details.",
    mandatory: "Mandatory",
    tagline: "Smart Bank Form Assistant",
    previewTitle: "Official IDFC Request",
    previewDesc: "Your request has been mapped to the IDFC FIRST Bank form. Please print the form.",
    printBtn: "Print Form",
    backToEdit: "Back to Edit",
    fields: {
      accountNumber: { label: "Account Number", help: "Please enter your 10-digit bank account number." },
      name: { label: "Customer Name", help: "Enter your full name as it appears in bank records." },
      customerType: { label: "Customer Type", help: "Select if you are a Resident or Non-Resident Indian.", options: ["Resident", "Non Resident Indian"] },
      chequesPerBook: { label: "Number of Leaves", help: "Select how many cheque leaves you want.", options: ["25", "50", "100"] },
      numberOfBooks: { label: "Number of Cheque Books", help: "Specify how many cheque books you want.", options: ["1", "2", "5"] },
      deliveryMode: { label: "Mode of Delivery", help: "Choose your delivery preference.", options: ["Communication Address"] }
    },
    validation: {
      required: "This field is required.",
      invalidAccount: "Enter a valid account number."
    }
  },
  te: {
    title: "చెక్ బుక్ అభ్యర్థన",
    uploadTitle: "పత్రాలను అప్‌లోడ్ చేయండి",
    uploadDesc: "మీ వివరాలను ఆటో-ఫిల్ చేయడానికి దయచేసి మీ పత్రాలను అప్‌లోడ్ చేయండి.",
    formTitle: "డిజిటల్ చెక్ అభ్యర్థన",
    autoFilled: "ఆటో-ఫిల్ చేయబడింది",
    submit: "నింపిన ఫారమ్‌ను రూపొందించండి",
    previewTitle: "రూపొందించిన అభ్యర్థన",
    previewDesc: "మీ అభ్యర్థన అధికారిక చెక్ బుక్ దరఖాస్తుకు మ్యాప్ చేయబడింది. దయచేసి ఫారమ్‌ను ప్రింట్ చేయండి.",
    printBtn: "ప్రింట్ చేయండి",
    backToEdit: "సవరించడానికి వెనుకకు"
  }
};

const InputWrapper = ({ id, label, help, children, isAutoFilled, speakingId, handleSpeak, t, errors }: any) => (
  <div className="relative animate-in fade-in duration-500">
    <div className="flex items-center justify-between mb-2">
      <label htmlFor={id} className="text-base font-bold text-slate-700 flex items-center gap-2">
        {label}
        {isAutoFilled && <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full uppercase tracking-tighter font-black ring-1 ring-blue-200">{t.autoFilled}</span>}
      </label>
      <button type="button" onClick={() => handleSpeak(help, id)} className={`p-2 rounded-xl transition-all shadow-sm ${speakingId === id ? 'bg-red-500 text-white' : 'bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600'}`}>
        {speakingId === id ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>
    </div>
    {children}
    {errors[id] && <p className="mt-2 text-sm text-red-500 font-bold flex items-center gap-2 animate-pulse"><AlertCircle className="w-4 h-4" /> {errors[id]}</p>}
  </div>
);

const SquareGrid = ({ text, count, className = "" }: { text: string, count: number, className?: string }) => {
  const chars = (text || "").toUpperCase().split('').slice(0, count);
  const grid = Array(count).fill('');
  chars.forEach((c, i) => grid[i] = c);
  
  return (
    <div className={`flex border-l border-t border-slate-900/30 ${className}`}>
      {grid.map((char, i) => (
        <div key={i} className="flex-1 aspect-square border-r border-b border-slate-900/30 flex items-center justify-center text-[10px] font-bold text-blue-900 bg-white">
          {char}
        </div>
      ))}
    </div>
  );
};

const ChequeBookRequestForm: React.FC<ChequeBookRequestFormProps> = ({ language, setLanguage, onBack }) => {
  const t = translations[language] || translations.en;
  const [uploads, setUploads] = useState<Record<string, string | null>>({ aadhaar: null, passbook: null, photo: null });
  const [formData, setFormData] = useState({
    accountNumber: '', name: '', customerType: 'Resident', chequesPerBook: '25', numberOfBooks: '1', deliveryMode: 'Communication Address'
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

  useEffect(() => {
    if ((uploads.aadhaar || uploads.passbook) && !isOCRRunning && autoFilledFields.length === 0) {
      setIsOCRRunning(true);
      setTimeout(() => {
        setFormData(prev => ({ ...prev, name: 'RAMA RAO PENMETSA', accountNumber: '4293810023' }));
        setAutoFilledFields(['name', 'accountNumber']);
        setIsOCRRunning(false);
      }, 2000);
    }
  }, [uploads, isOCRRunning, autoFilledFields]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = t.validation.required;
    if (!formData.accountNumber) newErrors.accountNumber = t.validation.required;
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
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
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
            <div className="w-20 h-20 bg-red-50 rounded-[28px] flex items-center justify-center text-red-600 mx-auto mb-6 shadow-inner ring-4 ring-red-100/50">
              <BookOpen className="w-10 h-10" />
            </div>
            <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-3">{t.previewTitle}</h1>
            <p className="text-lg text-slate-500 font-bold max-w-xl mx-auto">{t.previewDesc}</p>
          </div>

          {/* IDFC FIRST Bank Cheque Form Re-creation */}
          <div className="bg-white shadow-2xl border border-slate-200 relative mx-auto mb-12 p-[60px] font-sans text-[12px] text-slate-900" style={{ width: '100%', maxWidth: '800px', minHeight: '1000px' }}>
             <div className="flex justify-between items-start mb-10">
                <h2 className="text-[20px] font-bold text-slate-800 tracking-wide uppercase">Cheque Book Request Form</h2>
                <div className="bg-red-800 text-white p-4 rounded flex items-center gap-3">
                   <div className="w-8 h-8 bg-white text-red-800 font-black flex items-center justify-center text-xl">I</div>
                   <p className="font-bold leading-none uppercase">IDFC FIRST<br/><span className="font-light">Bank</span></p>
                </div>
             </div>

             <div className="flex justify-between items-center mb-8">
                <p className="text-[10px] opacity-60">Please fill in Black Ink and in CAPITAL LETTERS</p>
                <div className="flex items-center gap-2">
                   <span className="font-bold">Date:</span>
                   <SquareGrid text={new Date().toLocaleDateString().replace(/\//g, '')} count={8} className="w-32 h-6" />
                </div>
             </div>

             <div className="bg-slate-900 text-white px-4 py-1 font-bold uppercase mb-6 tracking-widest text-[10px]">Customer Details</div>

             <div className="space-y-6 mb-12">
                <div className="flex items-center gap-8">
                   <span className="font-bold w-32">Customer Type</span>
                   <div className="flex gap-4">
                      <div className="flex items-center gap-2"><div className={`w-3 h-3 border border-slate-900 ${formData.customerType === 'Resident' ? 'bg-slate-900' : ''}`}></div> Resident</div>
                      <div className="flex items-center gap-2"><div className={`w-3 h-3 border border-slate-900 ${formData.customerType !== 'Resident' ? 'bg-slate-900' : ''}`}></div> Non Resident Indian</div>
                   </div>
                </div>

                <div className="flex items-center gap-4">
                   <span className="font-bold w-32">*Account Number</span>
                   <SquareGrid text={formData.accountNumber} count={10} className="w-44 h-7" />
                </div>

                <div className="flex items-center gap-4">
                   <span className="font-bold w-32">*Customer Name</span>
                   <SquareGrid text={formData.name} count={35} className="flex-1 h-7" />
                </div>
             </div>

             <p className="mb-6 italic">Please issue a cheque book for the account above.</p>

             <div className="space-y-6 mb-12">
                <div className="flex items-center gap-8">
                   <span className="font-bold w-48">*Number of Leaves per Chequebook</span>
                   <div className="flex gap-6">
                      {["25", "50", "100"].map(l => (
                         <div key={l} className="flex items-center gap-2">
                            <div className={`w-3 h-3 border border-slate-900 ${formData.chequesPerBook === l ? 'bg-slate-900' : ''}`}></div> {l}
                         </div>
                      ))}
                   </div>
                </div>

                <div className="flex items-center gap-8">
                   <span className="font-bold w-48">Number of Cheque Books</span>
                   <span className="w-16 border border-slate-900 h-7 flex items-center justify-center font-bold text-blue-900">{formData.numberOfBooks}</span>
                </div>

                <div className="flex items-center gap-8">
                   <span className="font-bold w-48">*Mode of Delivery</span>
                   <div className="flex items-center gap-2">
                      <div className="w-3 h-3 border border-slate-900 bg-slate-900"></div> Communication Address
                   </div>
                </div>
             </div>

             <div className="bg-slate-900 text-white px-4 py-1 font-bold uppercase mb-6 tracking-widest text-[10px]">Declaration & Signature(s)</div>

             <div className="flex justify-between mt-20 pt-10 border-t border-slate-200">
                <div className="flex flex-col items-center">
                   <div className="w-48 h-20 border border-slate-300 bg-slate-50 mb-2"></div>
                   <p className="font-bold">Signature</p>
                </div>
                <div className="flex flex-col items-center opacity-20">
                   <div className="w-48 h-20 border border-slate-300 bg-slate-50 mb-2"></div>
                   <p className="font-bold">Signature</p>
                </div>
             </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center max-w-2xl mx-auto">
            <button onClick={() => setShowPreview(false)} className="w-full sm:flex-1 h-16 bg-white border-2 border-slate-200 text-slate-600 rounded-2xl font-black uppercase text-sm tracking-widest flex items-center justify-center gap-4 hover:bg-slate-50 transition-all"><ChevronLeft className="w-5 h-5" />{t.backToEdit}</button>
            <button onClick={() => window.print()} className="w-full sm:flex-1 h-16 bg-red-600 text-white rounded-2xl font-black uppercase text-sm tracking-widest flex items-center justify-center gap-4 hover:bg-red-700 shadow-xl transition-all active:scale-95"><Printer className="w-6 h-6" />{t.printBtn}</button>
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
        <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight shimmer-text mb-12 text-center">{t.title}</h1>
        
        <form onSubmit={handleSubmit} className="bg-white/90 backdrop-blur-2xl border-2 border-slate-100 rounded-[48px] p-10 shadow-2xl space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <InputWrapper id="name" label={t.fields.name.label} help={t.fields.name.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="accountNumber" label={t.fields.accountNumber.label} help={t.fields.accountNumber.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <input value={formData.accountNumber} onChange={e => setFormData({...formData, accountNumber: e.target.value})} maxLength={10} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl" />
            </InputWrapper>
            <InputWrapper id="chequesPerBook" label={t.fields.chequesPerBook.label} help={t.fields.chequesPerBook.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <select value={formData.chequesPerBook} onChange={e => setFormData({...formData, chequesPerBook: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl appearance-none">
                {t.fields.chequesPerBook.options.map((o:any) => <option key={o} value={o}>{o} Leaves</option>)}
              </select>
            </InputWrapper>
            <InputWrapper id="numberOfBooks" label={t.fields.numberOfBooks.label} help={t.fields.numberOfBooks.help} speakingId={speakingId} handleSpeak={handleSpeak} t={t} errors={errors}>
              <select value={formData.numberOfBooks} onChange={e => setFormData({...formData, numberOfBooks: e.target.value})} className="w-full px-8 py-5 rounded-[24px] border-2 bg-slate-50 border-slate-100 outline-none focus:border-blue-500 font-bold text-xl appearance-none">
                {t.fields.numberOfBooks.options.map((o:any) => <option key={o} value={o}>{o} Book(s)</option>)}
              </select>
            </InputWrapper>
          </div>
          <button type="submit" className="w-full py-8 bg-slate-900 text-white rounded-[32px] font-black text-2xl hover:bg-blue-600 transition-all">{t.submit}</button>
        </form>
      </main>
      <AIAssistant language={language} />
    </div>
  );
};

export default ChequeBookRequestForm;