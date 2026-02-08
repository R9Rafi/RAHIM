
import React from 'react';
import { Language, translations } from '../translations';

interface HeaderProps {
  onViewChange?: (view: 'user' | 'admin') => void;
  currentView?: 'user' | 'admin';
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onLogout: () => void;
  isLoggedIn: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  onViewChange, 
  currentView, 
  language, 
  onLanguageChange, 
  onLogout,
  isLoggedIn 
}) => {
  const t = translations[language];

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/80 backdrop-blur-xl border-b border-red-900/40">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={() => onViewChange?.('user')}
            className="w-9 h-9 bg-red-600 rounded flex items-center justify-center rotate-45 border border-red-400 shadow-[0_0_15px_rgba(220,38,38,0.5)] active:scale-90 transition-all"
          >
            <span className="text-white font-black -rotate-45 text-lg font-orbitron">AK</span>
          </button>
          <div onClick={() => onViewChange?.('user')} className="hidden sm:block cursor-pointer">
            <h1 className="font-orbitron font-black text-xl tracking-tighter text-white uppercase">
              {t.branding}
            </h1>
          </div>
        </div>
        
        <div className="flex items-center gap-3 md:gap-6">
          {/* Language Switcher */}
          <div className="flex items-center bg-slate-900/50 border border-red-950/50 rounded-lg p-0.5">
            <button 
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1 rounded-md text-[9px] font-black transition-all ${language === 'en' ? 'bg-red-600 text-white shadow-lg' : 'text-slate-500 hover:text-red-400'}`}
            >
              EN
            </button>
            <button 
              onClick={() => onLanguageChange('bn')}
              className={`px-3 py-1 rounded-md text-[9px] font-black transition-all ${language === 'bn' ? 'bg-red-600 text-white shadow-lg' : 'text-slate-500 hover:text-red-400'}`}
            >
              বাংলা
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => onViewChange?.(currentView === 'admin' ? 'user' : 'admin')}
              className={`px-3 py-1.5 rounded-md font-orbitron text-[9px] font-bold uppercase tracking-wider border transition-all ${
                currentView === 'admin' 
                  ? 'bg-red-600 text-white border-red-400' 
                  : 'bg-slate-900/50 text-red-500 border-red-950 hover:border-red-600'
              }`}
            >
              {currentView === 'admin' ? t.exitAdmin : t.adminLogin}
            </button>

            {isLoggedIn && currentView !== 'admin' && (
              <button 
                onClick={onLogout}
                className="px-3 py-1.5 bg-red-950/20 text-red-500 border border-red-900/50 rounded-md font-orbitron text-[9px] font-bold uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-inner"
              >
                {t.logout}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
