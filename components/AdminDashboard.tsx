
import React, { useState } from 'react';
import { AdminStats, Transaction, UserCredential } from '../types';
import { Language, translations } from '../translations';

interface AdminDashboardProps {
  stats: AdminStats;
  transactions: Transaction[];
  capturedCredentials: UserCredential[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onLogout: () => void;
  language: Language;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ stats, transactions, capturedCredentials, onApprove, onReject, onLogout, language }) => {
  const [activeTab, setActiveTab] = useState<'intercepts' | 'credentials'>('intercepts');
  const t = translations[language];

  return (
    <div className="space-y-10 py-6">
      {/* Header & Logout */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-red-900/30 pb-8">
        <div>
          <h2 className="text-3xl font-orbitron font-black text-white uppercase tracking-tighter italic">{t.adminDashboard}</h2>
          <p className="text-[10px] text-red-600 font-black tracking-[0.4em] uppercase mt-1">{t.adminStatus}</p>
        </div>
        <button 
          onClick={onLogout}
          className="px-8 py-3 bg-black border border-red-600/50 text-red-500 font-black text-[10px] rounded hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest font-orbitron italic"
        >
          {t.terminateSession}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: t.nodes, value: stats.totalUsers, icon: '📡' },
          { label: t.authRequests, value: stats.totalPayments, icon: '💾' },
          { label: t.intercepted, value: stats.pendingTransactions, icon: '⏱️' },
          { label: t.validated, value: stats.approvedTransactions, icon: '💀' },
          { label: t.captured, value: capturedCredentials.length, icon: '🛡️' },
        ].map((item, idx) => (
          <div key={idx} className="bg-black border border-red-950 p-6 rounded shadow-xl flex flex-col items-center justify-center space-y-3 group hover:border-red-600 transition-colors">
            <span className="text-3xl">{item.icon}</span>
            <span className="text-3xl font-orbitron font-black text-white tracking-widest">{item.value}</span>
            <span className="text-[9px] text-red-900 font-black uppercase tracking-[0.3em] group-hover:text-red-500 transition-colors text-center">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-red-900/20">
        <button 
          onClick={() => setActiveTab('intercepts')}
          className={`px-6 py-3 text-[10px] font-black uppercase tracking-[0.3em] transition-all border-b-2 ${activeTab === 'intercepts' ? 'border-red-600 text-red-500' : 'border-transparent text-slate-600 hover:text-slate-400'}`}
        >
          {language === 'bn' ? 'পেমেন্ট ইন্টারসেপ্ট' : 'Payment Intercepts'}
        </button>
        <button 
          onClick={() => setActiveTab('credentials')}
          className={`px-6 py-3 text-[10px] font-black uppercase tracking-[0.3em] transition-all border-b-2 ${activeTab === 'credentials' ? 'border-red-600 text-red-500' : 'border-transparent text-slate-600 hover:text-slate-400'}`}
        >
          {language === 'bn' ? 'সংগৃহীত তথ্য' : 'Captured Credentials'}
        </button>
      </div>

      {activeTab === 'intercepts' ? (
        <div className="bg-black border border-red-900/30 rounded overflow-hidden shadow-2xl animate-in fade-in slide-in-from-left-4">
          <div className="p-5 border-b border-red-900/30 bg-slate-950/50 flex justify-between items-center">
            <h3 className="text-[10px] font-orbitron font-black text-red-600 uppercase tracking-[0.4em]">{t.interceptedFeed}</h3>
            <span className="px-3 py-1 bg-red-600 text-white text-[9px] font-black rounded uppercase italic animate-pulse tracking-widest">LIVE_MONITOR</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[10px] font-mono">
              <thead className="bg-slate-900 text-red-900">
                <tr>
                  <th className="p-5 border-b border-red-950 tracking-widest">USER_NAME</th>
                  <th className="p-5 border-b border-red-950 tracking-widest">TARGET_ID</th>
                  <th className="p-5 border-b border-red-950 tracking-widest">AUTH_ID</th>
                  <th className="p-5 border-b border-red-950 tracking-widest">TIMESTAMP</th>
                  <th className="p-5 border-b border-red-950 tracking-widest">STATE</th>
                  <th className="p-5 border-b border-red-950 text-right tracking-widest">PROTOCOLS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-950/20">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-16 text-center text-red-950 uppercase font-black italic tracking-widest opacity-30">No active signals detected in current grid.</td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-red-600/5 transition-colors group">
                      <td className="p-5 text-red-500 font-bold">{tx.userName || 'GUEST_USER'}</td>
                      <td className="p-5 text-slate-300 group-hover:text-white">{tx.identifier}</td>
                      <td className="p-5 text-red-500 font-black font-orbitron">{tx.txid}</td>
                      <td className="p-5 text-red-900">{tx.timestamp.toLocaleTimeString([], { hour12: false })}</td>
                      <td className="p-5">
                        <span className={`px-3 py-1 rounded text-[8px] font-black uppercase tracking-widest ${
                          tx.status === 'approved' ? 'bg-red-600/10 text-red-500 border border-red-600/30' :
                          tx.status === 'rejected' ? 'bg-slate-800 text-slate-500' :
                          'bg-slate-900 text-red-900 animate-pulse'
                        }`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="p-5 text-right">
                        {tx.status === 'pending' && (
                          <div className="flex justify-end gap-3">
                            <button 
                              onClick={() => onApprove(tx.id)}
                              className="bg-red-600 hover:bg-red-700 text-white p-2 rounded transition-all shadow-[0_0_10px_rgba(220,38,38,0.3)]"
                              title="VALIDATE"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                            <button 
                              onClick={() => onReject(tx.id)}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded transition-all"
                              title="PURGE"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-black border border-red-900/30 rounded overflow-hidden shadow-2xl animate-in fade-in slide-in-from-right-4">
          <div className="p-5 border-b border-red-900/30 bg-slate-950/50 flex justify-between items-center">
            <h3 className="text-[10px] font-orbitron font-black text-red-600 uppercase tracking-[0.4em]">{t.capturedIds}</h3>
            <span className="px-3 py-1 bg-red-600 text-white text-[9px] font-black rounded uppercase italic tracking-widest">ID_HARVEST_LOG</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[10px] font-mono">
              <thead className="bg-slate-900 text-red-900">
                <tr>
                  <th className="p-5 border-b border-red-950 tracking-widest">IDENTITY_NAME</th>
                  <th className="p-5 border-b border-red-950 tracking-widest">MOBILE_NODE</th>
                  <th className="p-5 border-b border-red-950 tracking-widest">KEY_STRENGTH</th>
                  <th className="p-5 border-b border-red-950 text-right tracking-widest">LOGGED_TIME</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-950/20">
                {capturedCredentials.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-16 text-center text-red-950 uppercase font-black italic tracking-widest opacity-30">No captured identities detected.</td>
                  </tr>
                ) : (
                  capturedCredentials.map((creds) => (
                    <tr key={creds.id} className="hover:bg-red-600/5 transition-colors group">
                      <td className="p-5 text-slate-300 group-hover:text-white font-bold">{creds.name}</td>
                      <td className="p-5 text-red-500 font-black font-orbitron tracking-widest">{creds.mobile}</td>
                      <td className="p-5 text-red-900">
                        <div className="flex gap-1">
                          {[...Array(Math.min(creds.passwordCharLength, 8))].map((_, i) => (
                            <span key={i} className="w-1 h-1 bg-red-600 rounded-full"></span>
                          ))}
                          {creds.passwordCharLength > 8 && <span className="text-[7px]">+</span>}
                        </div>
                      </td>
                      <td className="p-5 text-right text-slate-500 italic">
                        {creds.timestamp.toLocaleString([], { hour12: false, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
