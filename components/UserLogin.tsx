
import React, { useState } from 'react';
import { UserCredential } from '../types';
import { Language, translations } from '../translations';

interface UserLoginProps {
  onLogin: (user: UserCredential) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

const UserLogin: React.FC<UserLoginProps> = ({ onLogin, language, onLanguageChange }) => {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const t = translations[language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError(t.errName);
      return;
    }

    if (mobile.length !== 11 || !/^\d+$/.test(mobile)) {
      setError(t.errMobile);
      return;
    }

    if (!password.trim()) {
      setError(t.errPass);
      return;
    }

    const newUser: UserCredential = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      mobile,
      passwordCharLength: password.length,
      timestamp: new Date()
    };

    onLogin(newUser);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-black to-slate-950"></div>
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-red-600/5 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-red-900/5 rounded-full blur-[120px]"></div>

      <div className="w-full max-w-md bg-black/40 backdrop-blur-3xl border border-red-900/30 rounded-2xl p-8 md:p-10 shadow-[0_0_60px_rgba(0,0,0,0.8)] relative z-10 animate-in fade-in zoom-in duration-500">
        {/* Language Toggle in Login Panel */}
        <div className="flex justify-end mb-6">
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
        </div>

        <div className="text-center mb-10 space-y-4">
          <div className="w-16 h-16 bg-red-600 rounded-2xl mx-auto flex items-center justify-center rotate-12 border border-red-400 shadow-[0_0_30px_rgba(220,38,38,0.4)] transition-transform hover:rotate-0 duration-500">
             <span className="text-white font-black -rotate-12 text-2xl font-orbitron">AK</span>
          </div>
          <h1 className="text-3xl font-orbitron font-black text-white uppercase italic tracking-tighter mt-6">
            {t.loginTitle}
          </h1>
          <p className="text-[10px] text-red-500/60 tracking-[0.4em] font-bold uppercase">{t.loginSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] text-red-900/80 font-black uppercase tracking-[0.2em] ml-1">{t.labelName}</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.placeholderName} 
              className="w-full bg-slate-900/50 border border-red-950 p-4 rounded-xl font-mono text-xs text-red-400 focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-all placeholder-red-900/30"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-red-900/80 font-black uppercase tracking-[0.2em] ml-1">{t.labelMobile}</label>
            <div className="relative">
              <input 
                type="tel" 
                maxLength={11}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder={t.placeholderMobile} 
                className={`w-full bg-slate-900/50 border ${mobile.length > 0 && mobile.length < 11 ? 'border-amber-500/50' : 'border-red-950'} p-4 rounded-xl font-mono text-xs text-red-400 focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-all placeholder-red-900/30`}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-mono text-red-900 font-black">
                {mobile.length}/11
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-red-900/80 font-black uppercase tracking-[0.2em] ml-1">{t.labelPassword}</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.placeholderPassword} 
              className="w-full bg-slate-900/50 border border-red-950 p-4 rounded-xl font-mono text-xs text-red-400 focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-all placeholder-red-900/30"
            />
          </div>

          {error && (
            <div className="bg-red-600/10 border border-red-600/30 p-4 rounded-xl text-red-500 text-[10px] font-black text-center uppercase tracking-widest italic animate-shake">
              [!] {error}
            </div>
          )}

          <button 
            type="submit"
            className="w-full group relative py-5 bg-red-600 hover:bg-red-700 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.3)] transition-all active:scale-95 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            <span className="font-orbitron font-black text-sm tracking-[0.3em] text-white uppercase italic">{t.btnEstablishLink}</span>
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-red-900/20 text-center">
          <p className="text-[9px] text-slate-500 uppercase font-mono tracking-widest leading-relaxed">
            {t.footerWarn}
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
