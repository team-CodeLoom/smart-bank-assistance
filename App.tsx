import React, { useState, useEffect } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import LanguageSelection from './components/LanguageSelection';
import ServiceSelection from './components/ServiceSelection';
import BankServiceSelection from './components/BankServiceSelection';
import AccountOpeningForm from './components/AccountOpeningForm';
import ATMCardForm from './components/ATMCardForm';
import KYCUpdateForm from './components/KYCUpdateForm';
import ChequeBookRequestForm from './components/ChequeBookRequestForm';
import PhysicalAccountGuide from './components/PhysicalAccountGuide';
import PhysicalChequeGuide from './components/PhysicalChequeGuide';
import PhysicalKYCGuide from './components/PhysicalKYCGuide';
import PhysicalATMGuide from './components/PhysicalATMGuide';
import Header from './components/Header';
import AIAssistant from './components/AIAssistant';
import { Page, FillingMode } from './types';
import { Sparkles, Camera, Smartphone, ChevronRight } from 'lucide-react';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('welcome');
  const [language, setLanguage] = useState<string | null>(null);
  const [fillingMode, setFillingMode] = useState<FillingMode | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  useEffect(() => {
    if (currentPage === 'welcome') {
      const timer = setTimeout(() => {
        setCurrentPage('language');
      }, 2100); 
      return () => clearTimeout(timer);
    }
  }, [currentPage]);

  const handleLanguageSelect = (lang: string) => {
    setLanguage(lang);
  };

  const handleContinue = () => {
    if (language) {
      setCurrentPage('service');
    }
  };

  const handleServiceSelect = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    if (fillingMode === 'physical') {
      if (serviceId === 'account' || serviceId === 'cheque' || serviceId === 'kyc' || serviceId === 'atm') {
        setCurrentPage('physical_guide');
      } else {
        // Fallback for other physical guides not yet implemented
        setCurrentPage('physical_guide');
      }
    } else {
      // Route to specific digital forms
      if (serviceId === 'account') {
        setCurrentPage('account_opening');
      } else if (serviceId === 'atm') {
        setCurrentPage('atm_card_form');
      } else if (serviceId === 'kyc') {
        setCurrentPage('kyc_update');
      } else if (serviceId === 'cheque') {
        setCurrentPage('cheque_book_request');
      } else {
        setCurrentPage('digital_form');
      }
    }
  };

  const getServiceName = (id: string | null) => {
    if (!id) return '';
    const names: Record<string, Record<string, string>> = {
      account: { en: 'Account Opening', te: 'ఖాతా తెరవడం', hi: 'खाता खोलना' },
      atm: { en: 'ATM / Debit Card Services', te: 'ATM / డెబిట్ కార్డ్ సేవలు', hi: 'ATM / डेबिट कार्ड सेवाएं' },
      cheque: { en: 'Cheque Book Request', te: 'చెక్ బుక్ అభ్యర్థన', hi: 'चेक बुक अनुरोध' },
      kyc: { en: 'KYC Update', te: 'KYC అప్‌డేట్', hi: 'KYC अपडेट' }
    };
    return names[id]?.[language || 'en'] || id;
  };

  const handleBackToServiceSelection = () => {
    setCurrentPage('bank_service_selection');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-100 overflow-hidden">
      {currentPage === 'welcome' && <WelcomeScreen />}
      
      {currentPage === 'language' && (
        <LanguageSelection 
          selectedLanguage={language} 
          onSelect={handleLanguageSelect} 
          onContinue={handleContinue} 
        />
      )}

      {currentPage === 'service' && language && (
        <ServiceSelection 
          language={language} 
          setLanguage={setLanguage}
          onBack={() => setCurrentPage('language')}
          onNavigate={(page) => {
            setFillingMode(page === 'physical_guide' ? 'physical' : 'digital');
            setCurrentPage('bank_service_selection');
          }}
        />
      )}

      {currentPage === 'bank_service_selection' && language && (
        <BankServiceSelection 
          language={language}
          setLanguage={setLanguage}
          fillingMode={fillingMode}
          onBack={() => setCurrentPage('service')}
          onSelectService={handleServiceSelect}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === 'account_opening' && language && (
        <AccountOpeningForm 
          language={language}
          setLanguage={setLanguage}
          onBack={handleBackToServiceSelection}
        />
      )}

      {currentPage === 'atm_card_form' && language && (
        <ATMCardForm 
          language={language}
          setLanguage={setLanguage}
          onBack={handleBackToServiceSelection}
        />
      )}

      {currentPage === 'kyc_update' && language && (
        <KYCUpdateForm 
          language={language}
          setLanguage={setLanguage}
          onBack={handleBackToServiceSelection}
        />
      )}

      {currentPage === 'cheque_book_request' && language && (
        <ChequeBookRequestForm 
          language={language}
          setLanguage={setLanguage}
          onBack={handleBackToServiceSelection}
        />
      )}

      {currentPage === 'physical_guide' && language && selectedServiceId === 'account' ? (
        <PhysicalAccountGuide 
          language={language}
          setLanguage={setLanguage}
          onBack={handleBackToServiceSelection}
        />
      ) : currentPage === 'physical_guide' && language && selectedServiceId === 'cheque' ? (
        <PhysicalChequeGuide 
          language={language}
          setLanguage={setLanguage}
          onBack={handleBackToServiceSelection}
        />
      ) : currentPage === 'physical_guide' && language && selectedServiceId === 'kyc' ? (
        <PhysicalKYCGuide 
          language={language}
          setLanguage={setLanguage}
          onBack={handleBackToServiceSelection}
        />
      ) : currentPage === 'physical_guide' && language && selectedServiceId === 'atm' ? (
        <PhysicalATMGuide 
          language={language}
          setLanguage={setLanguage}
          onBack={handleBackToServiceSelection}
        />
      ) : currentPage === 'physical_guide' && language && (
        <div className="fixed inset-0 flex flex-col bg-white animate-in fade-in duration-500 overflow-hidden">
          <Header 
            onBack={handleBackToServiceSelection} 
            currentLanguage={language} 
            setLanguage={setLanguage} 
          />
          
          <main className="flex-1 flex flex-col items-center justify-center p-6 pt-24 text-center">
            <div className="w-24 h-24 bg-blue-50 rounded-3xl flex items-center justify-center text-blue-600 mb-6 animate-bounce">
              <Camera className="w-12 h-12" />
            </div>
            
            <h2 className="text-3xl md:text-5xl font-black text-slate-800 mb-4 px-4 leading-tight">
              {getServiceName(selectedServiceId)}
            </h2>
            
            <div className="flex items-center gap-3 px-6 py-2 bg-slate-100 rounded-2xl mb-8">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <span className="font-bold text-slate-600 uppercase tracking-widest text-xs">
                Physical Form Guide
              </span>
            </div>

            <div className="max-w-md bg-white border border-slate-100 rounded-[32px] p-8 shadow-xl shadow-blue-500/5 mb-12">
              <p className="text-xl text-slate-500 font-medium leading-relaxed">
                {language === 'te' 
                  ? 'ఈ సేవ కోసం ఫిజికల్ గైడ్ ఇంకా అందుబాటులో లేదు. దయచేసి డిజిటల్ ఫారమ్ ప్రయత్నించండి.' 
                  : language === 'hi' 
                  ? 'इस सेवा के लिए भौतिक मार्गदर्शिका अभी उपलब्ध नहीं है। कृपया डिजिटल फॉर्म का प्रयास करें।' 
                  : 'Physical guide for this service is not yet available. Please try the digital form.'}
              </p>
            </div>

            <button 
              onClick={handleBackToServiceSelection}
              className="group flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-blue-600 transition-all active:scale-95 shadow-lg"
            >
              Go Back
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </main>

          <footer className="pb-8 text-center opacity-40">
            <p className="text-[10px] font-black text-slate-900 uppercase tracking-[1em]">Smart Bank Form Assistant</p>
          </footer>

          <AIAssistant language={language} />
        </div>
      )}

      {currentPage === 'digital_form' && language && (
        <div className="fixed inset-0 flex flex-col bg-white animate-in fade-in duration-500 overflow-hidden">
          <Header 
            onBack={handleBackToServiceSelection} 
            currentLanguage={language} 
            setLanguage={setLanguage} 
          />
          <main className="flex-1 flex flex-col items-center justify-center p-6 pt-24 text-center">
            <div className="w-24 h-24 bg-blue-50 rounded-3xl flex items-center justify-center text-blue-600 mb-6 animate-bounce">
              <Smartphone className="w-12 h-12" />
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-800 mb-4 px-4 leading-tight">
              {getServiceName(selectedServiceId)}
            </h2>
            <div className="flex items-center gap-3 px-6 py-2 bg-slate-100 rounded-2xl mb-8">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <span className="font-bold text-slate-600 uppercase tracking-widest text-xs">
                Digital Form Assistant
              </span>
            </div>
            <div className="max-w-md bg-white border border-slate-100 rounded-[32px] p-8 shadow-xl shadow-blue-500/5 mb-12">
              <p className="text-xl text-slate-500 font-medium leading-relaxed">
                We are preparing your request. Our smart assistant will help you shortly.
              </p>
              <div className="mt-8 flex flex-col gap-3">
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 w-1/2 animate-[shimmer_2s_infinite_linear]"></div>
                </div>
              </div>
            </div>
            <button 
              onClick={handleBackToServiceSelection}
              className="group flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-blue-600 transition-all shadow-lg"
            >
              Go Back
            </button>
          </main>
          <AIAssistant language={language} />
        </div>
      )}
    </div>
  );
};

export default App;
