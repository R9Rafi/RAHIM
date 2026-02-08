
import React from 'react';

interface PhishingMockProps {
  targetIdentifier?: string;
}

const PhishingMock: React.FC<PhishingMockProps> = ({ targetIdentifier }) => {
  return (
    <div className="bg-[#f2f6fb] rounded-lg p-4 font-sans text-slate-900 border-4 border-dashed border-red-500/50 relative overflow-hidden">
      <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] px-2 py-1 font-bold z-10 uppercase tracking-tighter shadow-lg">
        SCAM DETECTED
      </div>
      
      {targetIdentifier && (
        <div className="mb-4 p-2 bg-slate-900 text-teal-400 font-mono text-[10px] rounded border border-teal-900/50 flex items-center justify-between">
          <span className="uppercase">Target: {targetIdentifier}</span>
          <span className="animate-pulse">● LIVE_SIM</span>
        </div>
      )}

      <div className="max-w-[320px] mx-auto bg-[#e4006d] text-white rounded-lg p-5 shadow-2xl scale-95 md:scale-100 border border-white/10">
        <h2 className="text-xl font-bold text-center mb-4 font-sans">ট্রানজেকশন আইডি দিন</h2>

        <div className="bg-white text-black p-3 rounded mb-2 text-xs leading-tight shadow-sm">
          *247# ডায়াল করে অথবা bKash App এ যান
        </div>

        <div className="bg-white text-black p-3 rounded mb-2 text-xs leading-tight shadow-sm border-l-4 border-[#e4006d]">
          প্রাপক নম্বর:  
          <span className="text-[#e4006d] font-bold block text-lg mt-1 tracking-wider">01932938300</span>
          <div className="mt-1 pt-1 border-t border-red-100 flex items-center gap-1">
             <span className="text-[9px] text-red-600 font-bold uppercase">⚠️ Warning: Unverified Personal Account</span>
          </div>
        </div>

        <div className="bg-white text-black p-3 rounded mb-4 text-xs leading-tight shadow-sm">
          টাকার পরিমাণ:  
          <span className="text-[#e4006d] font-bold block text-lg">৳ 6,999</span>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase opacity-80 ml-1">Transaction ID</label>
          <input 
            type="text" 
            disabled
            placeholder="Transaction ID লিখুন" 
            className="w-full p-3 rounded border-none shadow-inner text-sm text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-white/20"
          />
        </div>

        <button className="w-full bg-[#d60000] hover:bg-red-700 text-white p-3 border-none rounded mt-5 text-sm font-bold cursor-not-allowed transition-colors shadow-lg active:scale-95">
          VERIFY
        </button>
        
        <div className="mt-4 text-[10px] text-center opacity-70 italic">
          bKash is a registered trademark. This is a simulation.
        </div>
      </div>
      
      <div className="mt-6 grid grid-cols-2 gap-2">
        <div className="p-2 bg-red-50 border border-red-200 rounded text-[9px] text-red-800">
           <strong>SPOOFED URL:</strong> Scammers use fake links to mimic bKash payment pages.
        </div>
        <div className="p-2 bg-amber-50 border border-amber-200 rounded text-[9px] text-amber-800">
           <strong>PERSONAL PAY:</strong> Real businesses use 'Merchant Payment', not 'Send Money' to personal numbers.
        </div>
      </div>
    </div>
  );
};

export default PhishingMock;
