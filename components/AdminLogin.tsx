
import React, { useState } from 'react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const ADMIN_PHONE = '01932938300';
  const ADMIN_PASS = '588628393';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (phoneNumber !== ADMIN_PHONE) {
      setError('আপনি এডমিন নন (You are not authorized)');
      return;
    }

    if (password !== ADMIN_PASS) {
      setError('ভুল পাসওয়ার্ড (Incorrect Phrase)');
      return;
    }

    onLoginSuccess();
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-black border border-red-900/30 rounded-xl p-8 md:p-10 shadow-[0_0_50px_rgba(220,38,38,0.15)] space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-3">
          <div className="inline-block p-4 bg-red-600/10 rounded-full border border-red-600/30 mb-2">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-orbitron font-black text-white uppercase italic tracking-tighter">Root Console</h2>
          <p className="text-[9px] text-red-600 font-black uppercase tracking-[0.4em]">ADMIN_AUTH_REQUIRED</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] text-red-900 font-black uppercase tracking-widest ml-1">Terminal Identifier</label>
            <input 
              type="text" 
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="ENTER ADMIN ID" 
              className="w-full bg-slate-900/50 border border-red-950 p-4 rounded-lg font-mono text-xs text-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-all placeholder-red-900/30"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-red-900 font-black uppercase tracking-widest ml-1">Access Phrase</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="ENTER SECURITY KEY" 
              className="w-full bg-slate-900/50 border border-red-950 p-4 rounded-lg font-mono text-xs text-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-all placeholder-red-900/30"
            />
          </div>

          {error && (
            <div className="bg-red-600/10 border border-red-600/30 p-4 rounded-lg text-red-500 text-[10px] font-black text-center uppercase tracking-widest italic animate-shake">
              [!] {error}
            </div>
          )}

          <button 
            type="submit"
            className="w-full py-5 bg-red-600 hover:bg-red-700 text-white font-orbitron font-black text-sm rounded-lg shadow-[0_0_20px_rgba(220,38,38,0.4)] transition-all active:scale-95 uppercase tracking-widest italic"
          >
            AUTHORIZE_ROOT
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
