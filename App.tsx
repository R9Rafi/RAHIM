
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import SecurityModal from './components/SecurityModal';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import UserLogin from './components/UserLogin';
import { SecurityDemoType, SecurityTip, SimulationLog, Transaction, AdminStats, UserCredential } from './types';
import { getSecurityEducation } from './services/geminiService';
import { Language, translations } from './translations';

const HACKING_STAGES = [
  { label: "collecting data of target", label_bn: "টার্গেট ডাটা সংগ্রহ করা হচ্ছে", duration: 60000 },
  { label: "detecting country", label_bn: "দেশ সনাক্ত করা হচ্ছে", duration: 30000 },
  { label: "detecting region", label_bn: "অঞ্চল সনাক্ত করা হচ্ছে", duration: 30000 },
  { label: "detecting current city", label_bn: "শহর সনাক্ত করা হচ্ছে", duration: 20000 },
  { label: "breaking by brute force", label_bn: "ব্রুট ফোর্স অ্যাটাক চলছে", duration: 60000 },
  { label: "spreading malware", label_bn: "ম্যালওয়্যার ছড়ানো হচ্ছে", duration: 60000 },
  { label: "hacking progress", label_bn: "হ্যাকিং অগ্রগতি", duration: 120000, hasPercentage: true },
];

const MODULE_PRICES: Record<string, string> = {
  [SecurityDemoType.FACEBOOK]: '2990',
  [SecurityDemoType.WHATSAPP]: '3380',
  [SecurityDemoType.CAMERA]: '2450',
  [SecurityDemoType.DEVICE]: '5850',
  [SecurityDemoType.GALLERY]: '2333',
  [SecurityDemoType.FREEFIRE]: '1299',
  [SecurityDemoType.PUBG]: '1300',
  [SecurityDemoType.LOCATION]: '2299',
  [SecurityDemoType.IMO]: '2799',
  [SecurityDemoType.TIKTOK]: '2999',
  [SecurityDemoType.LIKEE]: '2699',
  [SecurityDemoType.FACEBOOK_BAN]: '2899',
  [SecurityDemoType.NID_HACK]: '1990',
  [SecurityDemoType.EMAIL_ID_HACK]: '2990',
};

const COUNTRY_CODES = [
  { code: '+880', name: 'Bangladesh' },
  { code: '+91', name: 'India' },
  { code: '+1', name: 'USA/Canada' },
  { code: '+44', name: 'UK' },
  { code: '+92', name: 'Pakistan' },
  { code: '+971', name: 'UAE' },
  { code: '+966', name: 'Saudi Arabia' },
  { code: '+60', name: 'Malaysia' },
];

const App: React.FC = () => {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserCredential | null>(() => {
    const saved = localStorage.getItem('ak47_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [capturedCredentials, setCapturedCredentials] = useState<UserCredential[]>(() => {
    const saved = localStorage.getItem('ak47_captured');
    return saved ? JSON.parse(saved) : [];
  });

  // Language State
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('ak47_lang');
    return (saved as Language) || 'en';
  });

  const t = translations[language];

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('ak47_lang', language);
  }, [language]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ak47_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('ak47_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('ak47_captured', JSON.stringify(capturedCredentials));
  }, [capturedCredentials]);

  // Navigation State
  const [currentView, setCurrentView] = useState<'user' | 'admin'>('user');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // Security Tool State
  const [modalOpen, setModalOpen] = useState(false);
  const [activeDemo, setActiveDemo] = useState<SecurityDemoType | null>(null);
  const [securityTip, setSecurityTip] = useState<SecurityTip | null>(null);
  const [loadingTip, setLoadingTip] = useState(false);
  
  // Simulation State
  const [step, setStep] = useState(1); // 1: Input, 2: Payment, 3: Loading, 4: Result
  const [inputValue, setInputValue] = useState('');
  const [countryCode, setCountryCode] = useState('+880');
  const [transactionId, setTransactionId] = useState('');
  const [activeTxInternalId, setActiveTxInternalId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simLogs, setSimLogs] = useState<SimulationLog[]>([]);

  // Detailed Hacking Sequence State
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [stageProgress, setStageProgress] = useState(0); 
  const [isHackingSuccessful, setIsHackingSuccessful] = useState(false);

  // Admin Data
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalPayments: 0,
    pendingTransactions: 0,
    approvedTransactions: 0,
    capturedCredentials: 0
  });

  // Derived state: check if current transaction is approved
  const isCurrentTxApproved = useMemo(() => {
    if (!activeTxInternalId) return false;
    const tx = transactions.find(t => t.id === activeTxInternalId);
    return tx?.status === 'approved';
  }, [transactions, activeTxInternalId]);

  // Handle Hash-based Routing
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash === '#/admin') {
        setCurrentView('admin');
      } else {
        setCurrentView('user');
      }
    };
    window.addEventListener('hashchange', handleHash);
    handleHash();
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Update Stats
  useEffect(() => {
    const uniqueUsers = new Set(transactions.map(t => t.identifier)).size;
    const totalPayments = transactions.length;
    const pending = transactions.filter(t => t.status === 'pending').length;
    const approved = transactions.filter(t => t.status === 'approved').length;

    setStats({
      totalUsers: uniqueUsers || (transactions.length > 0 ? 1 : 0),
      totalPayments,
      pendingTransactions: pending,
      approvedTransactions: approved,
      capturedCredentials: capturedCredentials.length
    });
  }, [transactions, capturedCredentials]);

  // Hacking Sequence Effect
  useEffect(() => {
    let timer: number;
    if (isSimulating && step === 3 && isCurrentTxApproved && currentStageIndex < HACKING_STAGES.length) {
      const currentStage = HACKING_STAGES[currentStageIndex];
      const stageLabel = language === 'bn' ? currentStage.label_bn : currentStage.label;
      addLog(`STATUS: ${stageLabel.toUpperCase()}...`, 'info');

      if (currentStage.hasPercentage) {
        const start = Date.now();
        const updateProgress = () => {
          const elapsed = Date.now() - start;
          const progress = Math.min(Math.floor((elapsed / currentStage.duration) * 100), 100);
          setStageProgress(progress);
          
          if (elapsed < currentStage.duration) {
            timer = window.requestAnimationFrame(updateProgress);
          } else {
            setCurrentStageIndex(prev => prev + 1);
          }
        };
        timer = window.requestAnimationFrame(updateProgress);
      } else {
        timer = window.setTimeout(() => {
          setCurrentStageIndex(prev => prev + 1);
        }, currentStage.duration);
      }
    } else if (isSimulating && step === 3 && isCurrentTxApproved && currentStageIndex >= HACKING_STAGES.length) {
      setIsHackingSuccessful(true);
      addLog(t.hackingSuccessful.toUpperCase(), "success");
      timer = window.setTimeout(() => {
        setIsSimulating(false);
        setStep(4); 
      }, 2000);
    }
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(timer);
    };
  }, [isSimulating, step, isCurrentTxApproved, currentStageIndex, language, t]);

  const handleUserLogin = (user: UserCredential) => {
    setCurrentUser(user);
    setCapturedCredentials(prev => [user, ...prev]);
    addLog(`SECURITY ALERT: NEW IDENTITY AUTHENTICATED [${user.name}]`, 'warning');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    resetSim();
    setCurrentView('user');
  };

  const handleDemoClick = async (type: SecurityDemoType) => {
    setActiveDemo(type);
    setLoadingTip(true);
    setModalOpen(true);
    try {
      const tip = await getSecurityEducation(type);
      setSecurityTip(tip);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingTip(false);
    }
  };

  const addLog = (message: string, status: SimulationLog['status'] = 'info') => {
    const newLog: SimulationLog = {
      id: Math.random().toString(36).substr(2, 9),
      message,
      status,
      timestamp: new Date()
    };
    setSimLogs(prev => [newLog, ...prev].slice(0, 15));
  };

  const isValidUrl = (string: string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;  
    }
  };

  const isValidEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const startInitialScan = () => {
    if (!activeDemo) {
      addLog("VALIDATION ERROR: NO MODULE SELECTED", "error");
      return;
    }
    if (!inputValue) {
      addLog("VALIDATION ERROR: NO TARGET DATA", "error");
      return;
    }

    let isValid = false;
    const cleanValue = inputValue.trim();

    switch (activeDemo) {
      case SecurityDemoType.FACEBOOK:
      case SecurityDemoType.FACEBOOK_BAN:
        isValid = isValidUrl(cleanValue) && cleanValue.toLowerCase().includes('facebook.com');
        break;
      case SecurityDemoType.WHATSAPP:
      case SecurityDemoType.CAMERA:
      case SecurityDemoType.DEVICE:
      case SecurityDemoType.GALLERY:
      case SecurityDemoType.LOCATION:
      case SecurityDemoType.IMO:
      case SecurityDemoType.NID_HACK:
        isValid = /^\d{6,15}$/.test(cleanValue);
        break;
      case SecurityDemoType.FREEFIRE:
      case SecurityDemoType.PUBG:
        isValid = /^\d{5,15}$/.test(cleanValue);
        break;
      case SecurityDemoType.TIKTOK:
      case SecurityDemoType.LIKEE:
        isValid = cleanValue.length >= 3;
        break;
      case SecurityDemoType.EMAIL_ID_HACK:
        isValid = !!isValidEmail(cleanValue);
        break;
      default:
        isValid = cleanValue.length > 0;
    }

    if (!isValid) {
      addLog(language === 'bn' ? "ত্রুটি: অবৈধ ইনপুট" : "ERROR: INVALID INPUT", "error");
      return;
    }
    
    setStep(2);
    const targetIdentifier = isPhoneBasedModule(activeDemo) ? `${countryCode} ${cleanValue}` : cleanValue;
    addLog(`INITIALIZED TARGET: ${targetIdentifier}. AWAITING AUTHENTICATION.`, 'info');
  };

  const handlePaymentVerify = () => {
    if (!transactionId) {
      addLog("AUTH ERROR: TRANSACTION ID MISSING", "error");
      return;
    }
    
    const internalId = Math.random().toString(36).substr(2, 9);
    const newTx: Transaction = {
      id: internalId,
      userName: currentUser?.name, // Capturing the name of the logged-in user
      identifier: isPhoneBasedModule(activeDemo) ? `${countryCode} ${inputValue}` : inputValue,
      txid: transactionId,
      status: 'pending',
      timestamp: new Date()
    };
    setTransactions(prev => [newTx, ...prev]);
    setActiveTxInternalId(internalId);

    setIsSimulating(true);
    setCurrentStageIndex(0);
    setStageProgress(0);
    setIsHackingSuccessful(false);
    setStep(3);
    addLog(`AUTH_TOKEN_VERIFIED: ${transactionId} - AWAITING ADMIN VALIDATION`, 'warning');
  };

  const copyToClipboard = (text: string, provider: string) => {
    navigator.clipboard.writeText(text);
    addLog(`CLIPBOARD: ${provider} NUMBER COPIED`, 'success');
  };

  const resetSim = () => {
    setStep(1);
    setInputValue('');
    setTransactionId('');
    setActiveTxInternalId(null);
    setSimLogs([]);
    setCurrentStageIndex(0);
    setStageProgress(0);
    setIsHackingSuccessful(false);
    setIsSimulating(false);
    addLog("TERMINAL REBOOTED", "info");
  };

  const handleAdminApprove = (id: string) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'approved' } : t));
    if (activeTxInternalId === id) {
      addLog("ADMIN APPROVED TRANSACTION - STARTING SIMULATION", "success");
    }
  };

  const handleAdminReject = (id: string) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'rejected' } : t));
    if (activeTxInternalId === id) {
      addLog("ADMIN REJECTED TRANSACTION - ACCESS DENIED", "error");
    }
  };

  const handleViewChange = (view: 'user' | 'admin') => {
    window.location.hash = view === 'admin' ? '#/admin' : '#/';
  };

  const isPhoneBasedModule = (type: SecurityDemoType | null) => {
    if (!type) return false;
    return [
      SecurityDemoType.WHATSAPP,
      SecurityDemoType.CAMERA,
      SecurityDemoType.DEVICE,
      SecurityDemoType.GALLERY,
      SecurityDemoType.LOCATION,
      SecurityDemoType.IMO,
      SecurityDemoType.NID_HACK
    ].includes(type);
  };

  const getPlaceholder = (type: SecurityDemoType | null) => {
    if (!type) return t.searchPlaceholder;
    switch (type) {
      case SecurityDemoType.FACEBOOK: return "https://www.facebook.com/profile.php?id=...";
      case SecurityDemoType.WHATSAPP: return "ENTER PHONE NUMBER (WITHOUT CODE)";
      case SecurityDemoType.EMAIL_ID_HACK: return "ENTER TARGET EMAIL ADDRESS";
      default: return language === 'bn' ? "টার্গেট ডাটা দিন..." : "ENTER TARGET DATA...";
    }
  };

  if (currentView === 'user' && !currentUser) {
    return <UserLogin onLogin={handleUserLogin} language={language} onLanguageChange={setLanguage} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-red-500 selection:text-white pb-20">
      <Header 
        onViewChange={handleViewChange} 
        currentView={currentView} 
        language={language}
        onLanguageChange={setLanguage}
        onLogout={handleLogout}
        isLoggedIn={!!currentUser}
      />

      <main className="max-w-7xl mx-auto px-6 py-12">
        {currentView === 'user' ? (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-red-600 font-mono text-xs tracking-[0.6em] font-bold uppercase animate-pulse">control anything, anytime</h2>
              <h1 className="text-4xl md:text-6xl font-orbitron font-black uppercase text-white tracking-tighter leading-none italic">
                {t.toolName} : <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-700">{t.deviceHack}</span>
              </h1>
              <p className="text-red-900 font-mono text-[10px] max-w-xl mx-auto uppercase">
                {t.loggedInAs}: <span className="text-white font-black">{currentUser?.name}</span> • {t.verified}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              <div className="md:col-span-7 space-y-3 h-[600px] overflow-y-auto pr-2 custom-scroll">
                <h3 className="sticky top-0 z-10 bg-slate-950 py-2 text-red-500 text-[10px] font-black font-orbitron mb-4 uppercase tracking-[0.3em] flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-600 rounded-full animate-ping"></span>
                  {t.attackModules}
                </h3>
                
                <div className="space-y-3">
                  {Object.values(SecurityDemoType).map((type, index) => (
                    <button
                      key={type}
                      onClick={() => handleDemoClick(type)}
                      className={`group relative w-full text-left p-5 bg-black border-l-4 rounded-r transition-all hover:translate-x-3 shadow-lg ${activeDemo === type ? 'border-red-500 bg-red-950/10' : 'border-red-900 hover:bg-red-950/20 hover:border-red-500'}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`font-orbitron text-[11px] font-black tracking-widest transition-colors uppercase ${activeDemo === type ? 'text-red-500' : 'text-slate-400 group-hover:text-red-500'}`}>
                          <span className="text-red-600 mr-2">{index + 1}.</span> {type}
                        </span>
                        <div className={`h-[1px] transition-all ${activeDemo === type ? 'w-16 bg-red-500' : 'w-8 bg-red-900 group-hover:w-12 group-hover:bg-red-500'}`}></div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-5 space-y-6">
                <div className="bg-black border border-red-900/50 p-6 rounded shadow-2xl space-y-5 relative overflow-hidden min-h-[420px]">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-red-600/5 rotate-45 translate-x-8 -translate-y-8"></div>
                  
                  {step === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                      <div className="flex justify-between items-center border-b border-red-900/30 pb-2">
                        <h3 className="text-red-500 font-black text-[10px] uppercase font-orbitron tracking-widest">{t.targetAcquisition}</h3>
                        <span className="text-[10px] text-red-900 font-bold font-mono">{activeDemo ? 'MODULE_LOADED' : 'NODE_01'}</span>
                      </div>

                      {activeDemo && (
                        <div className="bg-red-600/10 border-l-4 border-red-600 p-3 flex justify-between items-center animate-in slide-in-from-left-2">
                           <div>
                              <p className="text-[8px] text-red-500 font-black uppercase tracking-widest font-mono">{t.selectedCost}</p>
                              <p className="text-[10px] text-white font-bold font-orbitron uppercase tracking-tighter truncate max-w-[150px]">{activeDemo}</p>
                           </div>
                           <div className="text-right">
                              <p className="text-red-500 font-black text-lg font-orbitron">৳ {MODULE_PRICES[activeDemo]}</p>
                           </div>
                        </div>
                      )}
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[9px] text-red-900 font-black uppercase tracking-widest ml-1">
                            {activeDemo === SecurityDemoType.FACEBOOK ? 'TARGET FACEBOOK PROFILE URL' : 
                             isPhoneBasedModule(activeDemo) ? 'TARGET PHONE NUMBER' : 
                             activeDemo === SecurityDemoType.EMAIL_ID_HACK ? 'TARGET EMAIL ADDRESS' : 'Target Identification Data'}
                          </label>
                          
                          <div className="flex flex-col gap-2">
                            {isPhoneBasedModule(activeDemo) && (
                              <div className="flex gap-2">
                                <select 
                                  value={countryCode}
                                  onChange={(e) => setCountryCode(e.target.value)}
                                  className="bg-slate-900 border border-red-900/40 p-3 rounded font-mono text-xs text-red-400 outline-none w-28"
                                >
                                  {COUNTRY_CODES.map(c => (
                                    <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
                                  ))}
                                </select>
                                <div className="flex-1">
                                  <input 
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    placeholder="NUMBER..."
                                    className="w-full bg-slate-900 border border-red-900/40 p-3 rounded font-mono text-xs text-red-400 focus:ring-1 focus:ring-red-600 outline-none"
                                  />
                                </div>
                              </div>
                            )}

                            {!isPhoneBasedModule(activeDemo) && (
                              <textarea 
                                value={inputValue} 
                                onChange={(e) => setInputValue(e.target.value)} 
                                placeholder={getPlaceholder(activeDemo)}
                                className="w-full bg-slate-900 border border-red-900/40 p-4 rounded font-mono text-xs text-red-400 focus:ring-1 focus:ring-red-600 outline-none transition-all h-32 resize-none placeholder-red-900/50"
                              />
                            )}
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={startInitialScan} 
                        className="w-full group relative py-5 bg-red-600 hover:bg-red-700 rounded shadow-[0_0_20px_rgba(220,38,38,0.3)] transition-all active:scale-95 overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                        <span className="font-orbitron font-black text-sm tracking-[0.3em] text-white uppercase italic">{t.btnStart}</span>
                      </button>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-4 h-full flex flex-col">
                      <div className="flex justify-between items-center border-b border-red-900/30 pb-2">
                        <h3 className="text-red-500 font-black text-[10px] uppercase font-orbitron tracking-widest">{t.paymentGateway}</h3>
                        <span className="text-[10px] text-red-900 font-bold font-mono">AUTH_VERIFY</span>
                      </div>
                      
                      <div className="flex justify-center items-center gap-8 py-3">
                        <img src="https://searchvectorlogo.com/wp-content/uploads/2020/02/bkash-logo-vector.png" alt="bKash" className="h-9 object-contain opacity-90" />
                        <div className="w-[1px] h-6 bg-red-900/40"></div>
                        <img src="https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png" alt="Nagad" className="h-9 object-contain opacity-90" />
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-red-900 font-black tracking-[0.2em] uppercase ml-1">Terminal Auth - Transaction ID</label>
                          <input 
                            type="text" 
                            value={transactionId} 
                            onChange={(e) => setTransactionId(e.target.value)} 
                            placeholder="PLEASE_INPUT_TXN_ID" 
                            className="w-full bg-slate-900 border border-red-600/30 p-4 rounded text-xs text-red-500 font-mono focus:ring-1 focus:ring-red-600 outline-none uppercase tracking-[0.3em] shadow-inner"
                          />
                        </div>

                        <div className="space-y-3 pt-1">
                           <div className="flex items-center justify-between bg-black/80 p-3 border border-orange-600/30 rounded group hover:border-orange-500 transition-all">
                              <div className="flex items-center gap-3">
                                 <span className="bg-orange-600 text-[8px] px-1.5 py-0.5 rounded text-white font-black uppercase tracking-tighter">Nagad</span>
                                 <div className="text-white font-orbitron font-black text-sm tracking-widest">01932938300</div>
                                 <img src="https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png" className="h-4" alt="Nagad" />
                              </div>
                              <button onClick={() => copyToClipboard('01932938300', 'Nagad')} className="text-orange-500 hover:text-white transition-colors p-1">
                                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                              </button>
                           </div>

                           <div className="flex items-center justify-between bg-black/80 p-3 border border-pink-600/30 rounded group hover:border-pink-500 transition-all">
                              <div className="flex items-center gap-3">
                                 <span className="bg-[#e4006d] text-[8px] px-1.5 py-0.5 rounded text-white font-black uppercase tracking-tighter">bKash</span>
                                 <div className="text-white font-orbitron font-black text-sm tracking-widest">01957609545</div>
                                 <img src="https://searchvectorlogo.com/wp-content/uploads/2020/02/bkash-logo-vector.png" className="h-4" alt="bKash" />
                              </div>
                              <button onClick={() => copyToClipboard('01957609545', 'bKash')} className="text-pink-500 hover:text-white transition-colors p-1">
                                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                              </button>
                           </div>
                        </div>

                        <div className="text-center space-y-2 py-2 border-t border-red-900/10">
                           <p className="text-[10px] text-red-500 font-black uppercase tracking-widest italic">Personal Account - Send Money Only</p>
                           <div className="bg-red-600/5 p-3 rounded border border-red-900/30">
                              <p className="text-[11px] text-white font-bold leading-snug">
                                 Please Send <span className="text-red-500 font-orbitron">৳ {activeDemo ? MODULE_PRICES[activeDemo] : '0'}</span> for the selected <br/> 
                                 <span className="text-red-400 uppercase tracking-tighter text-[10px]">{activeDemo}</span> module.
                              </p>
                           </div>
                        </div>

                        <button 
                          onClick={handlePaymentVerify} 
                          className="w-full py-4 bg-red-600 text-white font-black text-xs rounded hover:bg-red-700 transition-all active:scale-95 uppercase tracking-widest italic font-orbitron shadow-[0_0_20px_rgba(220,38,38,0.4)]"
                        >
                          {t.confirmExploit}
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="flex flex-col items-center justify-center py-12 space-y-8 animate-in fade-in duration-500">
                      <div className="relative w-32 h-32">
                        <div className="absolute inset-0 border-4 border-red-900/20 rounded-full"></div>
                        <div 
                          className="absolute inset-0 border-4 border-t-red-600 rounded-full animate-spin"
                          style={{ animationDuration: '1.5s' }}
                        ></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-red-500 font-orbitron font-black text-xl">
                            {!isCurrentTxApproved ? '...' : (HACKING_STAGES[currentStageIndex]?.hasPercentage ? `${stageProgress}%` : '...')}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-4 text-center">
                        {!isCurrentTxApproved ? (
                          <div className="space-y-3">
                            <h4 className="text-red-500 font-orbitron font-black text-xs uppercase tracking-[0.3em] animate-pulse">
                              {t.connecting}
                            </h4>
                            <p className="text-[9px] text-red-900 font-mono uppercase tracking-widest">Awaiting admin verification</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="flex items-center justify-center gap-2 text-green-500 font-orbitron font-black text-xs uppercase tracking-[0.3em] mb-2">
                              <span>{t.connected}</span>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                            <h4 className="text-red-500 font-orbitron font-black text-xs uppercase tracking-[0.3em] animate-pulse">
                              {language === 'bn' ? HACKING_STAGES[currentStageIndex]?.label_bn : HACKING_STAGES[currentStageIndex]?.label || t.hackingSuccessful}
                            </h4>
                          </div>
                        )}
                        
                        <div className="flex gap-1 justify-center">
                          {HACKING_STAGES.map((_, i) => (
                            <div key={i} className={`w-2 h-1 rounded-full ${!isCurrentTxApproved ? 'bg-red-900/30' : (i < currentStageIndex ? 'bg-green-500' : i === currentStageIndex ? 'bg-red-600 animate-pulse' : 'bg-red-900/30')}`}></div>
                          ))}
                        </div>
                      </div>

                      {isHackingSuccessful && (
                        <div className="flex items-center gap-2 text-green-500 font-orbitron font-black text-sm uppercase tracking-widest animate-in zoom-in">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
                          </svg>
                          {t.hackingSuccessful}
                        </div>
                      )}
                    </div>
                  )}

                  {step === 4 && (
                    <div className="flex flex-col items-center justify-center py-16 space-y-8 text-center animate-in zoom-in duration-500">
                      <div className="w-24 h-24 bg-red-600/10 rounded-full flex items-center justify-center border-2 border-red-600 shadow-[0_0_40px_rgba(220,38,38,0.4)] relative">
                        <div className="absolute inset-0 border-t-2 border-red-400 rounded-full animate-spin"></div>
                        <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-3xl font-orbitron font-black text-white uppercase italic">{t.accessGranted}</h3>
                        <p className="text-red-500 font-mono text-[10px] uppercase tracking-widest">DATA PACKET RECEIVED (EDUCATIONAL SIMULATION)</p>
                      </div>
                      <button onClick={resetSim} className="text-slate-500 font-mono text-[10px] uppercase hover:text-white underline tracking-[0.3em]">{t.rebootTerminal}</button>
                    </div>
                  )}

                  <div className="absolute bottom-4 left-0 w-full px-6 flex justify-between items-center">
                    <div className="text-[8px] text-red-950 uppercase font-mono tracking-widest font-black">AK-47 OPS INTERFACE</div>
                    <div className="flex gap-1.5">
                      <span className={`w-1.5 h-1.5 ${step >= 1 ? 'bg-red-600' : 'bg-red-950'}`}></span>
                      <span className={`w-1.5 h-1.5 ${step >= 2 ? 'bg-red-600' : 'bg-red-950'}`}></span>
                      <span className={`w-1.5 h-1.5 ${step >= 3 ? 'bg-red-600' : 'bg-red-950'}`}></span>
                      <span className={`w-1.5 h-1.5 ${step >= 4 ? 'bg-red-600' : 'bg-red-950'}`}></span>
                    </div>
                  </div>
                </div>

                <div className="bg-black border border-red-900 rounded p-4 font-mono text-[9px] h-40 overflow-y-auto space-y-1.5 shadow-2xl custom-scroll">
                  <div className="flex justify-between items-center mb-3 border-b border-red-900/30 pb-2">
                    <span className="text-red-900 font-black uppercase tracking-widest">ENCRYPTED_LOGS</span>
                    <span className="w-1 h-1 bg-red-600 rounded-full animate-pulse"></span>
                  </div>
                  {simLogs.length === 0 && <div className="text-red-950/40 italic">AWAITING INPUT COMMANDS...</div>}
                  {simLogs.map((log) => (
                    <div key={log.id} className="flex gap-3 leading-tight">
                      <span className="text-red-950 font-bold shrink-0">{log.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' })}</span>
                      <span className={`${log.status === 'error' ? 'text-rose-500' : log.status === 'warning' ? 'text-amber-500' : log.status === 'success' ? 'text-red-400' : 'text-slate-500'} uppercase tracking-tighter`}>
                        {log.status === 'warning' ? '[!] ' : log.status === 'error' ? '[X] ' : '[>] '}{log.message}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : !isAdminLoggedIn ? (
          <AdminLogin onLoginSuccess={() => setIsAdminLoggedIn(true)} />
        ) : (
          <AdminDashboard 
            stats={stats} 
            transactions={transactions} 
            capturedCredentials={capturedCredentials}
            onApprove={handleAdminApprove} 
            onReject={handleAdminReject}
            language={language}
            onLogout={() => {
              setIsAdminLoggedIn(false);
              setCurrentView('user');
            }}
          />
        )}
      </main>

      <footer className="max-w-4xl mx-auto px-6 py-12 border-t border-red-900/20 text-center">
        <div className="bg-red-950/5 border border-red-900/20 rounded p-8 space-y-4">
          <h4 className="text-red-600 font-orbitron font-black text-xs tracking-[0.5em] uppercase italic">{language === 'bn' ? 'শিক্ষামূলক সচেতনতা সিমুলেশন' : 'Educational Awareness Simulation'}</h4>
          <p className="text-slate-600 text-[9px] uppercase leading-relaxed font-mono max-w-2xl mx-auto">
            {t.educationalDisclaimer}
          </p>
        </div>
      </footer>

      <SecurityModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        data={securityTip}
        loading={loadingTip}
        activeDemoType={activeDemo}
        targetIdentifier={inputValue}
      />
    </div>
  );
};

export default App;
