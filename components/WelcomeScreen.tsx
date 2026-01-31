
import React, { useState, useEffect, useMemo } from 'react';

const greetings = [
  { text: "Hello", lang: "en" },
  { text: "నమస్తే", lang: "te" },
  { text: "नमस्ते", lang: "hi" }
];

const WelcomeScreen: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      size: Math.random() * 40 + 10,
      left: Math.random() * 100 + '%',
      bottom: Math.random() * 50 + '%',
      delay: Math.random() * 5 + 's',
      duration: Math.random() * 8 + 8 + 's'
    }));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setIsVisible(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % greetings.length);
        setIsVisible(true);
      }, 200); // Quick crossfade
    }, 800); // Rotates every 800ms

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center welcome-bg z-50 overflow-hidden">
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

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-50/50 rounded-full blur-[120px] -z-10 opacity-60"></div>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        <div key={currentIndex} className={`transition-all duration-300 ${isVisible ? 'animate-focus-in' : 'animate-focus-out'}`}>
          <h1 className="text-7xl md:text-9xl font-light tracking-tighter shimmer-text text-center select-none">
            {greetings[currentIndex].text}
          </h1>
        </div>
      </div>
      
      <div className="pb-24 flex flex-col items-center gap-6 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
        <p className="text-slate-400 text-[10px] md:text-xs tracking-[0.8em] uppercase font-bold text-center">
          Smart Bank Form Assistant
        </p>
        <div className="relative w-48 h-0.5 bg-slate-100 overflow-hidden rounded-full">
          <div className="absolute top-0 left-0 h-full bg-blue-500/60 w-1/3 animate-[shimmer_1.5s_infinite_linear]"></div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
