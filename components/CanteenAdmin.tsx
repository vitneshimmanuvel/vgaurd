
import React, { useState, useRef, useEffect } from 'react';
import { MEALS, DEPT_COLORS } from '../constants';
import { Shift, VisitorLog, Department } from '../types';

interface CanteenAdminProps {
  visitorLogs: VisitorLog[];
  onIssuePass: (name: string, purpose: string, dept: Department) => void;
  onLogExit: (id: string) => void;
}

const CanteenAdmin: React.FC<CanteenAdminProps> = ({ visitorLogs, onIssuePass, onLogExit }) => {
  const [activeTab, setActiveTab] = useState<'meals' | 'visitors' | 'scanner'>('meals');
  const [newVisitor, setNewVisitor] = useState({ name: '', purpose: '', dept: Department.ADMIN });
  const [scanResult, setScanResult] = useState<{ status: 'success' | 'error' | null, message: string }>({ status: null, message: '' });
  const [expandedVisitorId, setExpandedVisitorId] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const shiftStats = [
    { shift: Shift.SHIFT_1, count: 145, visitors: 12, topItem: 'Masala Dosa' },
    { shift: Shift.SHIFT_2, count: 210, visitors: 5, topItem: 'Kerala Thali' },
    { shift: Shift.SHIFT_3, count: 85, visitors: 2, topItem: 'Chapati & Curry' },
  ];

  const handleIssuePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVisitor.name || !newVisitor.purpose) return;
    onIssuePass(newVisitor.name, newVisitor.purpose, newVisitor.dept);
    setNewVisitor({ name: '', purpose: '', dept: Department.ADMIN });
  };

  const getStatusStyle = (status: VisitorLog['status']) => {
    switch (status) {
      case 'active': return 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.1)]';
      case 'exited': return 'bg-slate-50 text-slate-500 border-slate-200';
      case 'expired': return 'bg-rose-50 text-rose-700 border-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.1)]';
      default: return 'bg-slate-50 text-slate-500 border-slate-100';
    }
  };

  const getStatusDotColor = (status: VisitorLog['status']) => {
    switch (status) {
      case 'active': return 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)] animate-pulse';
      case 'exited': return 'bg-slate-400';
      case 'expired': return 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]';
      default: return 'bg-slate-400';
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      setScanResult({ status: 'error', message: 'Camera access denied or unavailable.' });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setIsCameraActive(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'scanner') startCamera();
    else stopCamera();
    return () => stopCamera();
  }, [activeTab]);

  const processScannedId = (id: string) => {
    const visitor = visitorLogs.find(log => log.id === id);
    if (visitor) {
      if (visitor.status === 'active') {
        onLogExit(id);
        setScanResult({ status: 'success', message: `Exit logged for ${visitor.name}` });
      } else {
        setScanResult({ status: 'error', message: `Pass ${id} is already ${visitor.status}` });
      }
    } else {
      setScanResult({ status: 'error', message: `Invalid or Unknown QR Code: ${id}` });
    }
    setTimeout(() => setScanResult({ status: null, message: '' }), 3000);
  };

  const simulateScan = () => {
    const activeVisitors = visitorLogs.filter(v => v.status === 'active');
    if (activeVisitors.length > 0) {
      const randomVisitor = activeVisitors[Math.floor(Math.random() * activeVisitors.length)];
      processScannedId(randomVisitor.id);
    } else {
      setScanResult({ status: 'error', message: 'No active visitors to simulate exit scan.' });
      setTimeout(() => setScanResult({ status: null, message: '' }), 3000);
    }
  };

  return (
    <div className="space-y-10 pb-20 animate-slide-up">
      <div className="flex bg-white p-2 rounded-[2.25rem] border border-slate-200 shadow-sm max-w-2xl mx-auto ring-8 ring-slate-100/50 overflow-hidden">
        {[
          { id: 'meals', label: 'Cuisine Metrics' },
          { id: 'visitors', label: 'Visitor Matrix' },
          { id: 'scanner', label: 'Access Terminal' }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.75rem] text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
              activeTab === tab.id ? 'bg-slate-900 text-white shadow-xl scale-[1.02] z-10' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'meals' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {shiftStats.map((stat) => (
            <div key={stat.shift} className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm hover:shadow-md transition-all group">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-10">{stat.shift}</h4>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-6xl font-black text-slate-900 tracking-tighter">{stat.count}</p>
                  <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">Active Demand</p>
                </div>
                <div className="text-right">
                   <div className="text-sm font-black text-[var(--primary)] mb-1">{stat.topItem}</div>
                   <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Peak Cuisine</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'visitors' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="bg-white p-10 rounded-[3.5rem] border border-slate-200 shadow-sm h-fit">
            <h3 className="text-2xl font-black text-slate-900 mb-8 tracking-tight">Issue Digital Pass</h3>
            <form onSubmit={handleIssuePass} className="space-y-6">
              <div className="text-left">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Visitor Identity</label>
                <input type="text" value={newVisitor.name} onChange={e => setNewVisitor({...newVisitor, name: e.target.value})} className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:border-[var(--primary)] transition-all" placeholder="Legal Full Name" />
              </div>
              <div className="text-left">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Objective of Visit</label>
                <input type="text" value={newVisitor.purpose} onChange={e => setNewVisitor({...newVisitor, purpose: e.target.value})} className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:border-[var(--primary)] transition-all" placeholder="E.g. Technical Audit" />
              </div>
              <button type="submit" className="w-full py-5 bg-[var(--primary)] text-white rounded-[1.75rem] font-black text-xs uppercase tracking-[0.2em] shadow-lg hover:brightness-110 active:scale-[0.98] transition-all">Authorize Pass</button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-[3.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Active Matrix</h3>
              <div className="flex gap-2">
                 <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                 <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Live Telemetry</span>
              </div>
            </div>
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 text-slate-400 uppercase text-[9px] font-black tracking-widest">
                  <tr>
                    <th className="px-10 py-6">Identity Node</th>
                    <th className="px-10 py-6">Pass Status</th>
                    <th className="px-10 py-6 text-right">Terminal Ops</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visitorLogs.map((log) => (
                    <React.Fragment key={log.id}>
                      <tr 
                        onClick={() => setExpandedVisitorId(expandedVisitorId === log.id ? null : log.id)}
                        className={`cursor-pointer transition-all duration-300 group ${expandedVisitorId === log.id ? 'bg-slate-50/50' : 'hover:bg-slate-50/30'}`}
                      >
                        <td className="px-10 py-6">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 shrink-0 shadow-sm border border-white">
                                <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${log.name}`} alt="Avatar" className="w-full h-full object-cover" />
                             </div>
                             <div>
                                <p className="font-black text-slate-900 text-sm">{log.name}</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{log.id}</p>
                             </div>
                          </div>
                        </td>
                        <td className="px-10 py-6">
                          <span className={`inline-flex items-center gap-3 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${getStatusStyle(log.status)}`}>
                            <span className={`w-2.5 h-2.5 rounded-full ${getStatusDotColor(log.status)}`}></span>
                            {log.status}
                          </span>
                        </td>
                        <td className="px-10 py-6 text-right">
                           <div className="flex items-center justify-end gap-3">
                             {log.status === 'active' && (
                               <button 
                                 onClick={(e) => { e.stopPropagation(); onLogExit(log.id); }}
                                 className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all active:scale-95 group/btn shadow-sm"
                               >
                                 <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                                 <span>Log Exit</span>
                               </button>
                             )}
                             <div className={`p-2.5 rounded-xl transition-all ${expandedVisitorId === log.id ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                               <svg className={`w-5 h-5 transition-transform duration-500 ${expandedVisitorId === log.id ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                             </div>
                           </div>
                        </td>
                      </tr>
                      {expandedVisitorId === log.id && (
                        <tr className="bg-white/50">
                          <td colSpan={3} className="px-10 py-10 animate-slide-up">
                            <div className="bg-white rounded-[3rem] p-12 border border-slate-200 shadow-2xl flex flex-col md:flex-row gap-12 relative overflow-hidden group/detail">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50"></div>
                                <div className="w-32 h-32 rounded-[2rem] overflow-hidden border-4 border-white shadow-xl bg-slate-50 shrink-0">
                                   <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${log.name}`} alt="Bio-Avatar" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1 space-y-10 relative">
                                   <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
                                      <div className="space-y-1">
                                         <h4 className="text-2xl font-black text-slate-900 tracking-tight">{log.name}</h4>
                                         <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{log.id}</p>
                                      </div>
                                      <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest border shadow-sm ${getStatusStyle(log.status)}`}>
                                         <span className={`w-3 h-3 rounded-full ${getStatusDotColor(log.status)}`}></span>
                                         Pass Status: {log.status}
                                      </div>
                                   </div>
                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
                                      <div className="space-y-3">
                                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                            Objective Analysis
                                         </p>
                                         <p className="text-lg font-black text-slate-800 leading-snug">{log.purpose}</p>
                                      </div>
                                      <div className="space-y-3">
                                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" /></svg>
                                            Target facility Node
                                         </p>
                                         <div className="flex items-center gap-3 px-5 py-2.5 bg-slate-50 rounded-2xl border border-slate-100 w-fit">
                                            <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: DEPT_COLORS[log.targetDept] }}></div>
                                            <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{log.targetDept}</p>
                                         </div>
                                      </div>
                                   </div>
                                   <div className="pt-10 border-t border-slate-100 flex flex-wrap items-center justify-between gap-8">
                                      <div className="space-y-3 text-left">
                                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Temporal Trail</p>
                                         <div className="flex items-center gap-5 text-sm font-bold text-slate-500">
                                            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl border border-emerald-100">
                                               <span className="text-[9px] font-black uppercase">Entry:</span> {log.entryTime}
                                            </div>
                                            {log.exitTime && (
                                               <div className="flex items-center gap-2 bg-rose-50 text-rose-700 px-3 py-1.5 rounded-xl border border-rose-100">
                                                  <span className="text-[9px] font-black uppercase">Exit:</span> {log.exitTime}
                                               </div>
                                            )}
                                         </div>
                                      </div>
                                      {log.status === 'active' && (
                                         <button onClick={(e) => { e.stopPropagation(); onLogExit(log.id); }} className="px-10 py-4 bg-slate-900 text-white rounded-[1.25rem] text-[10px] font-black uppercase tracking-[0.2em] hover:bg-rose-600 transition-all shadow-xl active:scale-95">Terminate Pass</button>
                                      )}
                                   </div>
                                </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              {visitorLogs.length === 0 && (
                <div className="py-20 text-center opacity-30">
                   <p className="font-black uppercase tracking-[0.5em] text-slate-400">No Personnel in Matrix</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'scanner' && (
        <div className="max-w-4xl mx-auto space-y-12 animate-slide-up">
          <div className="bg-white p-16 rounded-[4.5rem] border border-slate-200 shadow-2xl relative overflow-hidden text-center">
            <h3 className="text-4xl font-black text-slate-900 tracking-tight mb-10">Access Terminal</h3>
            <div className="relative max-w-lg mx-auto aspect-square bg-slate-900 rounded-[4rem] overflow-hidden border-[16px] border-slate-900 shadow-2xl group/camera">
               <video ref={videoRef} autoPlay playsInline className={`w-full h-full object-cover transition-opacity duration-1000 ${isCameraActive ? 'opacity-100' : 'opacity-0'}`} />
               <div className="absolute inset-0 border-[60px] border-black/20 pointer-events-none rounded-[3.5rem]"></div>
               <div className="absolute top-0 w-full h-1.5 bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.8)] animate-scan"></div>
               {!isCameraActive && (
                 <div className="absolute inset-0 flex items-center justify-center text-slate-600 font-black uppercase tracking-[0.3em] text-xs">Terminal Standby</div>
               )}
            </div>
            <div className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-8">
               <button onClick={simulateScan} className="px-14 py-6 bg-slate-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] hover:bg-slate-800 transition-all shadow-2xl active:scale-95">Simulate ID Scan</button>
               {scanResult.status && (
                 <div className={`px-10 py-6 rounded-[2rem] text-[12px] font-black uppercase border animate-in slide-in-from-left-6 ${scanResult.status === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                   {scanResult.message}
                 </div>
               )}
            </div>
          </div>
        </div>
      )}
      
      <style>{`
         @keyframes scan { 0% { top: 0; opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
         .animate-scan { animation: scan 3s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default CanteenAdmin;
