
import React, { useState } from 'react';
import { ChevronLeft, Globe, Check } from 'lucide-react';

interface HeaderProps {
  onBack: () => void;
  currentLanguage: string;
  setLanguage: (lang: string) => void;
}

const languages = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు' },
  { id: 'hi', label: 'Hindi', native: 'हिंदी' }
];

const Header: React.FC<HeaderProps> = ({ onBack, currentLanguage, setLanguage }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 h-20 px-6 flex items-center justify-between z-[100] backdrop-blur-md bg-white/70 border-b border-slate-100">
      <button 
        onClick={onBack}
        className="p-3 hover:bg-blue-50 rounded-2xl transition-all text-slate-600 active:scale-95 flex items-center gap-2 group"
      >
        <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
        <span className="font-medium hidden sm:inline">
          {currentLanguage === 'te' ? 'వెనుకకు' : currentLanguage === 'hi' ? 'पीछे' : 'Back'}
        </span>
      </button>

      <div className="relative">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={`px-4 py-2.5 rounded-2xl border flex items-center gap-2 transition-all active:scale-95 ${
            isOpen ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200 hover:border-blue-300'
          }`}
        >
          <Globe className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-slate-700 uppercase">{currentLanguage}</span>
        </button>

        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setIsOpen(false)} 
            />
            <div className="absolute right-0 mt-3 w-48 bg-white rounded-3xl shadow-2xl shadow-blue-500/10 border border-slate-100 py-3 z-20 animate-in zoom-in-95 duration-200 origin-top-right">
              {languages.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => {
                    setLanguage(lang.id);
                    setIsOpen(false);
                  }}
                  className={`w-full px-5 py-3 flex items-center justify-between transition-colors hover:bg-slate-50 ${
                    currentLanguage === lang.id ? 'text-blue-600 bg-blue-50/50' : 'text-slate-600'
                  }`}
                >
                  <div className="text-left">
                    <p className="font-bold text-sm">{lang.native}</p>
                    <p className="text-[10px] uppercase tracking-wider opacity-60">{lang.label}</p>
                  </div>
                  {currentLanguage === lang.id && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
