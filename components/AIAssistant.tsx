
import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Mic, MicOff, Volume2, Sparkles, VolumeX } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Message } from '../types';

interface AIAssistantProps {
  language: string;
}

const translations: Record<string, any> = {
  en: { 
    placeholder: "Ask me anything...", 
    hello: "Hello! How can I assist you with your banking needs today?",
    listening: "Listening...",
    assistant: "AI Assistant",
    listenBtn: "Listen",
    stopBtn: "Stop"
  },
  te: { 
    placeholder: "నన్ను ఏదైనా అడగండి...", 
    hello: "నమస్కారం! ఈరోజు మీ బ్యాంకింగ్ అవసరాలలో నేను మీకు ఎలా సహాయపడగలను?",
    listening: "వింటున్నాను...",
    assistant: "AI అసిస్టెంట్",
    listenBtn: "వినండి",
    stopBtn: "ఆపండి"
  },
  hi: { 
    placeholder: "मुझसे कुछ भी पूछें...", 
    hello: "नमस्ते! आज मैं आपकी बैंकिंग जरूरतों में आपकी कैसे मदद कर सकता हूँ?",
    listening: "सुन रहा हूँ...",
    assistant: "AI असिस्टेंट",
    listenBtn: "सुनें",
    stopBtn: "रोकें"
  }
};

const AIAssistant: React.FC<AIAssistantProps> = ({ language }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const t = translations[language] || translations.en;

  useEffect(() => {
    if (messages.length === 0 || (messages.length === 1 && messages[0].role === 'assistant')) {
      setMessages([{ role: 'assistant', content: t.hello }]);
    }
  }, [language, t.hello]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isLoading]);

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeakingIndex(null);
  };

  const speak = (text: string, index: number) => {
    if (!window.speechSynthesis) return;

    // If already speaking THIS message, stop it
    if (speakingIndex === index) {
      stopSpeaking();
      return;
    }

    // Stop any current speech before starting new one
    window.speechSynthesis.cancel();
    
    const voiceMap: Record<string, string> = { en: 'en-US', te: 'te-IN', hi: 'hi-IN' };
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceMap[language] || 'en-US';
    
    utterance.onstart = () => setSpeakingIndex(index);
    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);
    
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;
    
    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...messages.slice(1).map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }]
          })),
          { role: 'user', parts: [{ text: text }] }
        ],
        config: {
          systemInstruction: `You are a professional, polite, and patient bank assistant for "Smart Bank". 
          Respond EXCLUSIVELY in ${language === 'te' ? 'Telugu' : language === 'hi' ? 'Hindi' : 'English'}. 
          Your users are often elderly, so use clear, simple language and avoid complex banking jargon. 
          If they ask about filling forms, explain the process step-by-step.`,
        }
      });

      const assistantReply = response.text || "I'm sorry, I couldn't process that.";
      
      setMessages(prev => [...prev, { role: 'assistant', content: assistantReply }]);
    } catch (error) {
      console.error('Gemini API Error:', error);
      const errorMsg = language === 'te' ? 'క్షమించండి, సర్వర్‌ను సంప్రదించడంలో సమస్య ఉంది.' : 
                       language === 'hi' ? 'क्षमा करें, सर्वर से संपर्क करने में समस्या हुई।' : 
                       'I am having trouble connecting to my brain right now. Please try again.';
      setMessages(prev => [...prev, { role: 'assistant', content: errorMsg }]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMic = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      handleSend(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    
    recognition.start();
  };

  return (
    <>
      {/* Floating Action Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-16 h-16 sm:w-20 sm:h-20 bg-blue-600 text-white rounded-[24px] sm:rounded-[32px] shadow-[0_20px_50px_rgba(59,130,246,0.4)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-50 group overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-100%] group-hover:translate-x-[100%] duration-1000"></div>
        <MessageCircle className="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-lg" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-24 sm:right-8 sm:w-[450px] sm:h-[min(650px,85vh)] bg-white sm:rounded-[32px] shadow-[0_32px_128px_-16px_rgba(0,0,0,0.2)] border border-slate-100 flex flex-col z-[100] animate-in slide-in-from-bottom-12 duration-500 overflow-hidden">
          {/* Panel Header */}
          <div className="p-5 bg-blue-600 text-white flex items-center justify-between shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-12 translate-x-12"></div>
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-12 h-12 bg-white/10 backdrop-blur-xl rounded-xl flex items-center justify-center border border-white/20">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-lg leading-tight">{t.assistant}</h4>
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${speakingIndex !== null ? 'bg-yellow-400 animate-ping' : 'bg-green-400 animate-pulse'}`}></span>
                  <span className="text-[10px] font-black uppercase tracking-[0.15em] opacity-80">
                    {speakingIndex !== null ? 'Speaking...' : 'Gemini 3 Flash Active'}
                  </span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => {
                stopSpeaking();
                setIsOpen(false);
              }}
              className="p-2.5 hover:bg-white/10 rounded-xl transition-all active:scale-90"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Messages Area */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-5 space-y-6 bg-slate-50/30 scroll-smooth"
          >
            {messages.map((m, i) => (
              <div 
                key={i} 
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-400`}
              >
                <div 
                  className={`max-w-[90%] p-5 rounded-[24px] text-lg font-medium shadow-sm leading-relaxed ${
                    m.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                  }`}
                >
                  {m.content}
                </div>
                {m.role === 'assistant' && (
                   <button 
                    onClick={() => speak(m.content, i)}
                    className={`mt-2 p-2 rounded-xl transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest border border-transparent shadow-sm ${
                      speakingIndex === i 
                        ? 'bg-red-500 text-white hover:bg-red-600 scale-105' 
                        : 'bg-white text-blue-600 hover:bg-blue-50 hover:border-blue-100 active:scale-95'
                    }`}
                   >
                     {speakingIndex === i ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                     {speakingIndex === i ? t.stopBtn : t.listenBtn}
                   </button>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 p-4 bg-white rounded-2xl border border-slate-100 w-24 justify-center shadow-sm">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce delay-200"></span>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-5 bg-white border-t border-slate-100">
            <div className="flex items-center gap-2 bg-slate-100 rounded-[24px] p-2 pl-5 border-2 border-transparent focus-within:border-blue-500/30 transition-all">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder={t.placeholder}
                className="flex-1 bg-transparent border-none focus:ring-0 text-slate-700 text-base font-semibold placeholder:text-slate-400"
              />
              <button 
                onClick={toggleMic}
                className={`p-3 rounded-xl transition-all shadow-sm ${
                  isListening 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : 'bg-white text-blue-600 hover:bg-blue-50 active:bg-blue-100'
                }`}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <button 
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 active:scale-95 shadow-lg shadow-blue-200"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            {isListening && (
              <p className="text-center text-red-500 text-[10px] font-black uppercase mt-3 tracking-widest animate-pulse">
                {t.listening}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant;
