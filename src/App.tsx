import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Key, 
  Ticket, 
  ShieldCheck, 
  Database, 
  ArrowRight, 
  Lock, 
  Unlock, 
  Terminal,
  Activity,
  AlertCircle,
  FileText,
  User
} from 'lucide-react';

// --- Types ---
interface LogEntry {
  id: string;
  sender: string;
  message: string;
  type: 'info' | 'success' | 'error';
  timestamp: string;
}

interface Step {
  id: number;
  title: string;
  description: string;
  icon: any;
}

const STEPS: Step[] = [
  { id: 1, title: 'Step 1: Authenticate (AS)', description: 'Send password to Auth Server to get TGT.', icon: Key },
  { id: 2, title: 'Step 2: Request Service (TGS)', description: 'Present TGT to get a specific Service Ticket.', icon: Ticket },
  { id: 3, title: 'Step 3: Access Service', description: 'Present Service Ticket to access protected API.', icon: ShieldCheck },
];

export default function App() {
  // State
  const [currentStep, setCurrentStep] = useState(1);
  const [username, setUsername] = useState('demo');
  const [password, setPassword] = useState('kerberos123');
  const [tgt, setTgt] = useState<string | null>(null);
  const [serviceTicket, setServiceTicket] = useState<string | null>(null);
  const [protectedData, setProtectedData] = useState<any>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add a log entry
  const addLog = (sender: string, message: string, type: 'info' | 'success' | 'error' = 'info') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      sender,
      message,
      type,
      timestamp: new Date().toLocaleTimeString(),
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50));
  };

  // Binary background component - Modern Digital Cloud
  const SecurityBackground = () => (
    <div className="fixed inset-0 pointer-events-none overflow-hidden bg-[#030303]">
      <div className="absolute inset-0 cyber-grid opacity-30" />
      <div className="noise-bg absolute inset-0" />
      
      {/* Organic Glows */}
      <div 
        className="absolute w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[120px]" 
        style={{ top: '10%', left: '10%', animation: 'float 20s ease-in-out infinite' }} 
      />
      <div 
        className="absolute w-[400px] h-[400px] rounded-full bg-red-500/5 blur-[100px]" 
        style={{ bottom: '10%', right: '10%', animation: 'float 25s ease-in-out infinite reverse' }} 
      />

      {/* Subtle Binary Bits */}
      <div className="absolute inset-0 flex flex-wrap gap-4 p-8 opacity-[0.03] font-mono text-[10px] select-none">
        {Array.from({ length: 400 }).map((_, i) => (
          <span key={i} className={i % 7 === 0 ? 'text-red-500' : 'text-blue-500'}>
            {Math.random() > 0.5 ? '1' : '0'}
          </span>
        ))}
      </div>
    </div>
  );

  // STEP 1: Login to AS
  const handleASLogin = async () => {
    setIsLoading(true);
    setError(null);
    addLog('Client', `Beginning authentication for user: ${username}`);

    try {
      const res = await fetch('/api/as/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (res.ok) {
        setTgt(data.tgt);
        addLog('AS Server', 'Identity confirmed. Ticket Granting Ticket (TGT) issued.', 'success');
        addLog('Client', 'TGT stored in local security wallet.');
        setCurrentStep(2);
      } else {
        throw new Error(data.error || 'Authentication failed');
      }
    } catch (err: any) {
      setError(err.message);
      addLog('System', `Error: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 2: Request Service Ticket from TGS
  const handleTGSRequest = async () => {
    if (!tgt) return;
    setIsLoading(true);
    setError(null);
    addLog('Client', 'Requesting Service Ticket (ST) from TGS...');

    try {
      const res = await fetch('/api/tgs/ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tgt, serviceId: 'SECURE_STORAGE_API' }),
      });

      const data = await res.json();
      if (res.ok) {
        setServiceTicket(data.serviceTicket);
        addLog('TGS Server', 'TGT validated. Service Ticket (ST) generated successfully.', 'success');
        addLog('Client', 'ST received for resource: SECURE_STORAGE_API.');
        setCurrentStep(3);
      } else {
        throw new Error(data.error || 'Ticket request rejected');
      }
    } catch (err: any) {
      setError(err.message);
      addLog('System', `Error: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 3: Access Service
  const handleServiceAccess = async () => {
    if (!serviceTicket) return;
    setIsLoading(true);
    setError(null);
    addLog('Client', 'Presenting Service Ticket to storage endpoint...');

    try {
      const res = await fetch('/api/service/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceTicket }),
      });

      const data = await res.json();
      if (res.ok) {
        setProtectedData(data.data);
        addLog('Resource Server', 'Security verification passed. Decrypted content served.', 'success');
        addLog('Client', 'Protected data retrieved successfully.');
      } else {
        throw new Error(data.error || 'Access denied');
      }
    } catch (err: any) {
      setError(err.message);
      addLog('System', `Error: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const resetFlow = () => {
    setTgt(null);
    setServiceTicket(null);
    setProtectedData(null);
    setCurrentStep(1);
    setLogs([]);
    setError(null);
    addLog('System', 'Environment reset.');
  };

  return (
    <div className="min-h-screen bg-[#030303] font-sans text-slate-300 overflow-x-hidden selection:bg-blue-500/30">
      <SecurityBackground />
      
      {/* Header */}
      <header className="relative z-20 glass-panel border-x-0 border-t-0 p-6 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-2.5 rounded-lg shadow-lg shadow-blue-500/20">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white">Kerberos Protocol</h1>
              <p className="text-slate-500 text-xs font-mono font-medium tracking-widest uppercase">Technical Simulation Environment</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className={`flex items-center gap-3 px-4 py-2 rounded-full border transition-all ${tgt ? 'border-blue-500 bg-blue-500/5 glow-blue' : 'border-white/5'}`}>
              <div className={`w-2 h-2 rounded-full ${tgt ? 'bg-blue-500 pulse-glow' : 'bg-slate-700'}`} />
              <span className={`text-xs font-bold tracking-widest uppercase ${tgt ? 'text-blue-400' : 'text-slate-600'}`}>TGT Active</span>
            </div>
            <div className={`flex items-center gap-3 px-4 py-2 rounded-full border transition-all ${serviceTicket ? 'border-red-500 bg-red-500/5 glow-red' : 'border-white/5'}`}>
              <div className={`w-2 h-2 rounded-full ${serviceTicket ? 'bg-red-500 pulse-glow' : 'bg-slate-700'}`} />
              <span className={`text-xs font-bold tracking-widest uppercase ${serviceTicket ? 'text-red-400' : 'text-slate-600'}`}>ST Ready</span>
            </div>
            <button 
              onClick={resetFlow}
              className="text-xs font-black uppercase tracking-[0.2em] px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all text-slate-400 hover:text-white"
            >
              Reset Protocol
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10">
        
        {/* Left Column */}
        <div className="lg:col-span-8 flex flex-col gap-10">
          
          {/* Steps */}
          <div className="grid grid-cols-3 gap-6">
            {STEPS.map((step) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              
              return (
                <div key={step.id} className="relative group">
                  <div className={`
                    flex flex-col items-center p-6 rounded-2xl border-2 transition-all duration-500
                    ${isActive ? 'glass-panel border-blue-500 scale-105 shadow-2xl' : 'bg-white/5 border-transparent opacity-40'}
                    ${isCompleted ? 'bg-indigo-500/5 border-indigo-500 opacity-100' : ''}
                  `}>
                    <div className={`
                      w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all
                      ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-800 text-slate-500'}
                      ${isCompleted ? 'bg-indigo-600 text-white' : ''}
                    `}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className={`text-[10px] font-black text-center uppercase tracking-[0.2em] ${isActive ? 'text-white' : 'text-slate-500'}`}>{step.title}</h3>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Controller */}
          <div className="glass-panel rounded-3xl p-10 flex-1 min-h-[500px] shadow-2xl relative overflow-hidden">
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="h-full flex flex-col"
                >
                  <div className="mb-12 border-b border-white/5 pb-6">
                    <h2 className="text-3xl font-black text-white tracking-tight uppercase">Identity Verification</h2>
                    <p className="text-slate-500 text-sm mt-1 font-mono uppercase tracking-widest">Phase 01: Authentication Server (AS)</p>
                  </div>
                  
                  <div className="max-w-md w-full mx-auto space-y-8">
                    <div className="space-y-3">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Account Identifier</label>
                      <input 
                        type="text" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-mono text-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-700"
                        placeholder="Enter username..."
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Access Token</label>
                      <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-mono text-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all placeholder:text-slate-700"
                        placeholder="Enter password..."
                      />
                    </div>
                    <button 
                      onClick={handleASLogin}
                      disabled={isLoading}
                      className="w-full py-5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-500/20 transition-all transform hover:-translate-y-1 active:translate-y-0.5 flex items-center justify-center gap-3"
                    >
                      {isLoading ? 'Verifying...' : 'Request TGT'}
                      {!isLoading && <ArrowRight className="w-5 h-5" />}
                    </button>
                    <div className="pt-8 text-center border-t border-white/5 mt-8">
                      <p className="text-xs text-slate-500 uppercase tracking-widest">
                        Demo Accounts Available: <span className="text-blue-500">demo</span> / <span className="text-blue-400">kerberos123</span>
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div 
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  className="h-full flex flex-col"
                >
                  <div className="mb-12 border-b border-white/5 pb-6">
                    <h2 className="text-3xl font-black text-white tracking-tight uppercase">Token Exchange</h2>
                    <p className="text-slate-500 text-sm mt-1 font-mono uppercase tracking-widest">Phase 02: Ticket Granting Server (TGS)</p>
                  </div>

                  <div className="flex-1 flex flex-col xl:flex-row gap-12 items-center justify-center">
                    <div className="w-full xl:w-1/2 p-8 rounded-3xl bg-slate-950 border border-white/5 relative group">
                      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Lock className="w-32 h-32" />
                      </div>
                      <div className="flex items-center gap-3 text-blue-400 font-mono text-xs mb-6 font-black uppercase tracking-[0.2em]">
                        <Key className="w-4 h-4" />
                        <span>Payload: Encrypted_TGT</span>
                      </div>
                      <div className="font-mono text-[11px] text-blue-300 break-all leading-relaxed p-6 bg-black rounded-2xl border border-blue-500/20 max-h-[180px] overflow-y-auto transition-all">
                        {tgt}
                      </div>
                      <div className="mt-6 flex items-center justify-between">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Verified by KDC: True</span>
                        <Unlock className="w-4 h-4 text-blue-500/20" />
                      </div>
                    </div>

                    <div className="xl:w-1/2 space-y-8">
                      <div className="p-8 bg-blue-500/5 rounded-3xl border border-blue-500/10">
                        <p className="text-sm text-slate-400 leading-relaxed italic">
                          Authentication successful. You now hold a TGT (Ticket Granting Ticket). This allows you to request specific service permissions without re-entering your password.
                        </p>
                      </div>
                      <button 
                        onClick={handleTGSRequest}
                        disabled={isLoading}
                        className="w-full py-5 bg-white text-black hover:bg-slate-200 disabled:opacity-50 rounded-2xl font-black uppercase tracking-[0.2em] shadow-2xl transition-all transform hover:-translate-y-1 active:translate-y-0.5 flex items-center justify-center gap-3"
                      >
                        {isLoading ? 'Issuing...' : 'Request Service Ticket'}
                        {!isLoading && <ArrowRight className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div 
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -50 }}
                  className="h-full flex flex-col"
                >
                  <div className="mb-12 border-b border-white/5 pb-6">
                    <h2 className="text-3xl font-black text-white tracking-tight uppercase">Service Authorization</h2>
                    <p className="text-slate-500 text-sm mt-1 font-mono uppercase tracking-widest">Phase 03: Resource Server Access</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-8">
                      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
                        <div className="absolute -bottom-10 -right-10 p-4 opacity-5 rotate-12">
                          <Ticket className="w-48 h-48 text-red-500" />
                        </div>
                        <div className="flex items-center justify-between mb-6">
                          <span className="px-4 py-1.5 bg-red-500/10 text-red-400 text-xs font-black rounded-full border border-red-500/20 uppercase tracking-widest">
                            Service Ticket
                          </span>
                          <span className="text-[10px] text-slate-500 font-bold uppercase font-mono tracking-widest">Expire: 300s</span>
                        </div>
                        <div className="font-mono text-[10px] text-red-400 break-all bg-black p-6 rounded-2xl border border-red-500/20 max-h-[120px] overflow-y-auto leading-relaxed">
                          {serviceTicket}
                        </div>
                      </div>

                      <button 
                        onClick={handleServiceAccess}
                        disabled={isLoading || !!protectedData}
                        className={`w-full py-6 rounded-2xl font-black tracking-[0.2em] uppercase transition-all shadow-2xl ${
                          protectedData 
                            ? 'bg-indigo-600/20 border-2 border-indigo-600 text-indigo-400 cursor-default glow-blue' 
                            : 'bg-red-600 hover:bg-red-500 text-white glow-red transform hover:-translate-y-1'
                        }`}
                      >
                        {isLoading ? 'Authorizing...' : protectedData ? 'Authorization Granted' : 'Claim Protected Data'}
                      </button>
                    </div>

                    <div className="flex flex-col">
                      <AnimatePresence>
                        {protectedData ? (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-gradient-to-br from-slate-900 to-black border border-indigo-500/30 p-8 rounded-3xl h-full flex flex-col shadow-2xl"
                          >
                            <div className="flex items-center gap-4 mb-8 text-indigo-400">
                              <Database className="w-8 h-8" />
                              <h3 className="text-xl font-black uppercase tracking-tight">Decrypted Metadata</h3>
                            </div>
                            <div className="flex-1 space-y-8 font-mono text-sm">
                              <div className="p-6 bg-indigo-500/5 rounded-2xl border-l-2 border-indigo-500">
                                <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Decrypted Content</p>
                                <p className="text-white text-lg font-bold italic leading-relaxed">"{protectedData.secretInfo}"</p>
                              </div>
                              <div className="grid grid-cols-2 gap-8 border-t border-white/5 pt-8">
                                <div>
                                  <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Owner UID</p>
                                  <p className="text-blue-400 font-bold text-base">{protectedData.requestedBy}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Signed TS</p>
                                  <p className="text-slate-300 text-base">{new Date(protectedData.timestamp).toLocaleTimeString()}</p>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          <div className="flex-1 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-slate-700 p-12 text-center relative overflow-hidden">
                            <Lock className="w-16 h-16 mb-6 opacity-10" />
                            <p className="text-sm font-bold uppercase tracking-widest">Target Resource: Locked</p>
                            <p className="text-[10px] mt-2 opacity-40 uppercase font-mono">Present Service Ticket to Extract Content</p>
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Terminal Logs */}
        <div className="lg:col-span-4 flex flex-col h-full glass-panel rounded-3xl shadow-2xl overflow-hidden">
          <div className="p-5 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Terminal className="w-4 h-4 text-blue-500" />
              <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Protocol.Telemetery</span>
            </div>
            <div className="flex gap-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
              <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
            </div>
          </div>
          
          <div className="flex-1 p-6 overflow-y-auto font-mono text-[11px] space-y-6 custom-scrollbar">
            <AnimatePresence initial={false}>
              {logs.length === 0 ? (
                <div className="text-slate-800 font-black italic uppercase tracking-widest text-center mt-10">Awaiting Signal...</div>
              ) : (
                logs.map((log) => (
                  <motion.div 
                    key={log.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="group"
                  >
                    <div className="flex justify-between items-center mb-1.5 px-2">
                      <span className={`text-xs font-black uppercase tracking-widest ${
                        log.type === 'success' ? 'text-indigo-400' : 
                        log.type === 'error' ? 'text-red-500' : 
                        'text-slate-400'
                      }`}>{log.sender}</span>
                      <span className="text-[10px] text-slate-600 font-bold">{log.timestamp}</span>
                    </div>
                    <div className={`p-3 rounded-xl border transition-all ${
                      log.type === 'success' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-100' : 
                      log.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-100' : 
                      'bg-white/5 border-white/10 text-slate-300'
                    }`}>
                      <p className="leading-relaxed font-medium uppercase text-xs tracking-tight">{log.message}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

          <div className="p-6 bg-black/40 border-t border-white/5">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
              <div className="text-[9px] text-slate-600 leading-relaxed font-bold uppercase tracking-tighter">
                Disclaimer: This simulation implements a simplified Kerberos V5 flow using modern cryptographic tokens. Symmetric key exchange is represented via signature-based verification.
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto p-6 md:px-12 pb-20 mt-12">
        <div className="glass-panel rounded-3xl p-10 shadow-2xl">
          <div className="flex flex-col md:flex-row gap-12 text-[11px] font-mono leading-relaxed">
            <div className="flex-1 space-y-4">
              <h4 className="text-xs font-black text-white uppercase tracking-[0.3em] flex items-center gap-3">
                <span className="w-1 h-4 bg-blue-500" />
                Auth Gateway (AS)
              </h4>
              <p className="text-slate-500">
                Primary identity layer. Validates credentials and generates a Ticket Granting Ticket (TGT). The TGT is encrypted with the TGS's key, making it opaque to the client.
              </p>
            </div>
            <div className="flex-1 space-y-4">
              <h4 className="text-xs font-black text-white uppercase tracking-[0.3em] flex items-center gap-3">
                <span className="w-1 h-4 bg-red-500" />
                Ticket Manager (TGS)
              </h4>
              <p className="text-slate-500">
                Authorization layer. Exchanges a valid TGT for a Service Ticket (ST) targeting a specific resource. This prevents the primary Auth Server from being overwhelmed.
              </p>
            </div>
            <div className="flex-1 space-y-4">
              <h4 className="text-xs font-black text-white uppercase tracking-[0.3em] flex items-center gap-3">
                <span className="w-1 h-4 bg-slate-400" />
                Target Service
              </h4>
              <p className="text-slate-500 text-slate-400 italic">
                Final resource provider. Validates the ST presented by the client using a secret key shared with the TGS. No direct password communication ever occurs here.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

