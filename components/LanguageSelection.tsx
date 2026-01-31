
import React, { useEffect, useCallback, useMemo } from 'react';
import { CheckCircle2, Volume2, Globe } from 'lucide-react';

interface LanguageSelectionProps {
  selectedLanguage: string | null;
  onSelect: (lang: string) => void;
  onContinue: () => void;
}

const languages = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు' },
  { id: 'hi', label: 'Hindi', native: 'हिंदी' }
];

const LanguageSelection: React.FC<LanguageSelectionProps> = ({ selectedLanguage, onSelect, onContinue }) => {
  
  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      size: Math.random() * 30 + 5,
      left: Math.random() * 100 + '%',
      bottom: Math.random() * 100 + '%',
      delay: Math.random() * 5 + 's',
      duration: Math.random() * 10 + 10 + 's'
    }));
  }, []);

  const playVoiceInstruction = useCallback(() => {
    window.speechSynthesis.cancel(); 
    
    const instructions = [
      { text: "Please select your language.", lang: "en-US" },
      { text: "దయచేసి మీ భాషను ఎంచుకోండి.", lang: "te-IN" }, 
      { text: "कृपया अपनी भाषा चुनें।", lang: "hi-IN" }      
    ];

    const playSequentially = (index: number) => {
      if (index >= instructions.length) return;
      
      const utterance = new SpeechSynthesisUtterance(instructions[index].text);
      utterance.lang = instructions[index].lang;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      
      utterance.onend = () => {
        setTimeout(() => playSequentially(index + 1), 250);
      };

      utterance.onerror = (e) => {
        console.warn(`Speech error in ${instructions[index].lang}:`, e);
        playSequentially(index + 1); 
      };
      
      window.speechSynthesis.speak(utterance);
    };

    playSequentially(0);
  }, []);

  useEffect(() => {
    const timer = setTimeout(playVoiceInstruction, 500);
    return () => {
      window.speechSynthesis.cancel();
      clearTimeout(timer);
    };
  }, [playVoiceInstruction]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center welcome-bg z-40 px-6 py-12 animate-in fade-in duration-1000 overflow-y-auto relative">
      {/* Background Particles consistent with Page 1 */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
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

      {/* Decorative center glow consistent with Page 1 */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-50/40 rounded-full blur-[120px] -z-10 opacity-60"></div>

      {/* Voice Replay Button */}
      <button 
        onClick={playVoiceInstruction}
        className="absolute top-8 right-8 p-3 bg-white/90 backdrop-blur-md rounded-2xl hover:bg-blue-50 transition-all border border-slate-100 shadow-xl shadow-slate-200/40 active:scale-90 group z-50"
        aria-label="Replay instruction"
      >
        <Volume2 className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform" />
      </button>

      <div className="w-full max-w-2xl flex flex-col items-center relative z-10 py-8">
        <div className="mb-8 flex flex-col items-center gap-4 animate-in slide-in-from-top-6 duration-1000">
          <div className="w-16 h-16 bg-blue-50/50 backdrop-blur-md rounded-2xl flex items-center justify-center mb-1 shadow-inner border border-blue-100/50">
            <Globe className="w-8 h-8 text-blue-600 animate-pulse" />
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-800 text-center tracking-tight shimmer-text select-none">
            Select Your Language
          </h2>
          <div className="h-1.5 w-12 bg-blue-600/20 rounded-full"></div>
        </div>

        <div className="w-full space-y-4">
          {languages.map((lang, index) => (
            <button
              key={lang.id}
              onClick={() => onSelect(lang.id)}
              style={{ animationDelay: `${index * 120 + 300}ms` }}
              className={`w-full md:w-[90%] mx-auto flex items-center justify-between px-8 py-5 rounded-2xl border-2 transition-all duration-500 animate-in fade-in slide-in-from-bottom-8 fill-mode-both group relative overflow-hidden backdrop-blur-sm ${
                selectedLanguage === lang.id
                  ? 'border-blue-600 bg-blue-50/80 shadow-2xl shadow-blue-500/20 scale-[1.02]'
                  : 'border-slate-100/60 bg-white/80 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/50 hover:scale-[1.01]'
              }`}
            >
              <div className="text-left relative z-10">
                <p className={`text-xl md:text-2xl font-bold transition-colors duration-300 ${selectedLanguage === lang.id ? 'text-blue-700' : 'text-slate-800'}`}>
                  {lang.native}
                </p>
                <p className={`text-[9px] font-black tracking-[0.4em] uppercase mt-1 transition-colors duration-300 ${selectedLanguage === lang.id ? 'text-blue-400' : 'text-slate-400'}`}>
                  {lang.label}
                </p>
              </div>
              
              <div className={`transition-all duration-500 relative z-10 ${selectedLanguage === lang.id ? 'opacity-100 scale-100 translate-x-0' : 'opacity-0 scale-50 translate-x-4'}`}>
                <CheckCircle2 className="w-8 h-8 text-blue-600 drop-shadow-md" />
              </div>
            </button>
          ))}
        </div>

        {/* Continue Button Area */}
        <div className="h-24 w-full flex items-center justify-center mt-8">
          {selectedLanguage && (
            <button
              onClick={onContinue}
              className="w-full md:w-[70%] h-14 bg-blue-600 hover:bg-blue-700 text-white font-black text-lg rounded-2xl shadow-2xl shadow-blue-600/40 transition-all animate-in zoom-in duration-500 hover:scale-[1.03] active:scale-95 flex items-center justify-center gap-4 group"
            >
              Continue
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform duration-300">
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          )}
        </div>
      </div>

      <div className="pb-8 text-center opacity-40 animate-in fade-in duration-1000 delay-1000">
        <p className="text-[10px] tracking-[0.8em] font-black text-slate-900 uppercase">
          Smart Bank Form Assistant
        </p>
      </div>
    </div>
  );
};

export default LanguageSelection;
