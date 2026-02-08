
import React, { useState } from 'react';
import { SecurityTip, SecurityDemoType } from '../types';
import PhishingMock from './PhishingMock';

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: SecurityTip | null;
  loading: boolean;
  activeDemoType: SecurityDemoType | null;
  targetIdentifier: string;
}

const SecurityModal: React.FC<SecurityModalProps> = ({ isOpen, onClose, data, loading, activeDemoType, targetIdentifier }) => {
  const [showExample, setShowExample] = useState(false);

  if (!isOpen) return null;

  // Check if preview is allowed for the current demo type
  // User requested to remove preview for various modules including Email ID Hack.
  const isPreviewAllowed = 
    activeDemoType !== SecurityDemoType.FACEBOOK && 
    activeDemoType !== SecurityDemoType.WHATSAPP &&
    activeDemoType !== SecurityDemoType.CAMERA &&
    activeDemoType !== SecurityDemoType.DEVICE &&
    activeDemoType !== SecurityDemoType.GALLERY &&
    activeDemoType !== SecurityDemoType.FREEFIRE &&
    activeDemoType !== SecurityDemoType.PUBG &&
    activeDemoType !== SecurityDemoType.LOCATION &&
    activeDemoType !== SecurityDemoType.IMO &&
    activeDemoType !== SecurityDemoType.TIKTOK &&
    activeDemoType !== SecurityDemoType.LIKEE &&
    activeDemoType !== SecurityDemoType.FACEBOOK_BAN &&
    activeDemoType !== SecurityDemoType.NID_HACK &&
    activeDemoType !== SecurityDemoType.EMAIL_ID_HACK;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-950 border border-red-600/30 rounded shadow-[0_0_100px_rgba(220,38,38,0.1)] animate-in fade-in zoom-in duration-300">
        <div className="sticky top-0 z-10 p-1 bg-gradient-to-r from-red-600 via-rose-500 to-red-600 h-1"></div>
        
        <div className="p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-6">
              <div className="w-14 h-14 border-2 border-red-600/10 border-t-red-600 rounded-full animate-spin"></div>
              <p className="text-red-600 font-mono animate-pulse uppercase text-xs tracking-[0.4em] font-black">Decoding Intelligence...</p>
            </div>
          ) : data ? (
            <div className="space-y-8">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-orbitron font-black text-white uppercase tracking-tighter italic">{data.title}</h2>
                  <div className={`mt-3 inline-block px-4 py-1 rounded-sm text-[9px] font-black uppercase tracking-[0.2em] border ${
                    data.riskLevel === 'Critical' ? 'bg-red-600/10 text-red-500 border-red-600/50' :
                    data.riskLevel === 'High' ? 'bg-orange-600/10 text-orange-500 border-orange-600/50' :
                    'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    THREAT STATUS: {data.riskLevel}
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="text-red-900 hover:text-red-500 transition-colors p-2"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6 font-mono">
                <div className="bg-black p-6 rounded border border-red-950 shadow-inner">
                  <h3 className="text-red-600 text-[10px] font-black mb-4 uppercase flex items-center gap-3 tracking-[0.2em]">
                    <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                    ATTACK VECTOR IDENTIFIED
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed font-sans">{data.vulnerability}</p>
                </div>

                <div className="bg-red-600/5 p-6 rounded border border-red-900/30">
                  <h3 className="text-red-400 text-[10px] font-black mb-4 uppercase flex items-center gap-3 tracking-[0.2em]">
                    <span className="w-2 h-2 bg-slate-400 rounded-full"></span>
                    MITIGATION PROTOCOL
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed font-sans">{data.prevention}</p>
                </div>
              </div>

              {isPreviewAllowed && (
                <div className="mt-8 pt-8 border-t border-red-900/30">
                  <button 
                    onClick={() => setShowExample(!showExample)}
                    className="w-full flex items-center justify-between p-4 bg-red-600/5 hover:bg-red-600/10 border border-red-900/30 rounded transition-all group"
                  >
                    <span className="text-[10px] font-black text-red-600 uppercase tracking-[0.3em] font-orbitron">
                      {showExample ? 'CLOSE PREVIEW' : 'PREVIEW PHISHING VECTOR'}
                    </span>
                    <svg className={`w-5 h-5 text-red-600 transition-transform ${showExample ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {showExample && (
                    <div className="mt-6 animate-in slide-in-from-top-4 duration-300">
                      <PhishingMock targetIdentifier={targetIdentifier} />
                    </div>
                  )}
                </div>
              )}

              <div className="pt-8 border-t border-red-900/30 flex justify-between items-center gap-4">
                <p className="text-[9px] text-red-950 italic font-mono uppercase tracking-tighter">
                  SESSIONID: {Math.random().toString(36).substr(2, 9).toUpperCase()} | TARGET_INF: {targetIdentifier || 'GUEST_NODE'}
                </p>
                <button 
                  onClick={onClose}
                  className="px-10 py-3 bg-red-600 hover:bg-red-700 text-white font-black rounded text-[10px] transition-all active:scale-95 shadow-[0_0_20px_rgba(220,38,38,0.4)] uppercase tracking-widest italic font-orbitron"
                >
                  DISMISS
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-red-600 font-orbitron font-black uppercase tracking-widest text-xl">CRITICAL SYSTEM FAILURE</p>
              <button onClick={onClose} className="mt-8 text-slate-500 hover:text-white underline text-xs uppercase font-bold font-mono tracking-widest">RETURN_HOME</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SecurityModal;
