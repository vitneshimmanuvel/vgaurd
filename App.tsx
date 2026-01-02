
import React, { useState, useEffect } from 'react';
import TrackingMap from './components/TrackingMap';
import CanteenOrdering from './components/CanteenOrdering';
import CanteenAdmin from './components/CanteenAdmin';
import { INITIAL_EMPLOYEES, ZONES, THEME_CONFIGS } from './constants';
import { Employee, Department, VisitorLog, AppTheme } from './types';
import { getHRPolicyAnswer } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tracking' | 'canteen' | 'safety'>('dashboard');
  const [theme, setTheme] = useState<AppTheme>(AppTheme.CLASSIC_LIGHT);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [visitorLogs, setVisitorLogs] = useState<VisitorLog[]>([]);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [activityFeed, setActivityFeed] = useState<{id: string, text: string, time: string, type: string}[]>([]);

  // New state for quick visitor entry
  const [quickVisitor, setQuickVisitor] = useState({ name: '', host: '', time: '' });

  useEffect(() => {
    const config = THEME_CONFIGS[theme];
    const root = document.documentElement;
    root.style.setProperty('--primary', config.primary);
    root.style.setProperty('--accent', config.accent);
    root.style.setProperty('--bg-main', config.bg);
    root.style.setProperty('--bg-sidebar', config.sidebar);
    root.style.setProperty('--bg-surface', config.surface);
    root.style.setProperty('--text-main', config.text);
    root.style.setProperty('--border-color', config.border);
  }, [theme]);

  useEffect(() => {
    const interval = setInterval(() => {
      setEmployees(prev => prev.map(emp => {
        const currentZone = ZONES.find(z => z.id === emp.location.zone);
        if (!currentZone) return emp;
        let newX = emp.location.x + (Math.random() * 8 - 4);
        let newY = emp.location.y + (Math.random() * 8 - 4);
        newX = Math.max(currentZone.x + 20, Math.min(currentZone.x + currentZone.w - 20, newX));
        newY = Math.max(currentZone.y + 20, Math.min(currentZone.y + currentZone.h - 20, newY));
        return { ...emp, location: { ...emp.location, x: newX, y: newY } };
      }));

      if (Math.random() > 0.93) {
        const randomEmp = employees[Math.floor(Math.random() * employees.length)];
        const zone = ZONES.find(z => z.id === randomEmp.location.zone);
        setActivityFeed(prev => [{
          id: Math.random().toString(36).substr(2, 5),
          text: `${randomEmp.name} scanned in at ${zone?.name || 'Loading Bay'}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: randomEmp.dept === Department.VISITOR ? 'visitor' : 'employee'
        }, ...prev].slice(0, 10));
      }
    }, 1200);
    return () => clearInterval(interval);
  }, [employees]);

  const handleIssuePass = (name: string, purpose: string, dept: Department, host?: string) => {
    const id = `V-VIS-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = Date.now();
    const entryTime = new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const newLog: VisitorLog = {
      id, name, purpose: host ? `Meeting with ${host}` : purpose, targetDept: dept,
      entryTime,
      entryTimestamp: now, status: 'active'
    };
    
    const newVisitor: Employee & { meetingWith?: string } = {
      id, name, dept: Department.VISITOR, gender: 'Male',
      location: { x: 300, y: 250, zone: 'Z5' },
      status: 'present', lastSeen: entryTime,
      // We'll cast this or just add it to the tracking logic
      meetingWith: host
    };

    setVisitorLogs(prev => [newLog, ...prev]);
    setEmployees(prev => [...prev, newVisitor as any]);
    
    setActivityFeed(prev => [{
      id: Math.random().toString(36).substr(2, 5),
      text: `NEW VISITOR: ${name} registered for ${host || 'Meeting'}`,
      time: entryTime,
      type: 'visitor'
    }, ...prev]);
  };

  const handleQuickRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickVisitor.name || !quickVisitor.host) return;
    handleIssuePass(quickVisitor.name, `Meeting ${quickVisitor.host}`, Department.ADMIN, quickVisitor.host);
    setQuickVisitor({ name: '', host: '', time: '' });
  };

  const handleLogExit = (id: string) => {
    setVisitorLogs(prev => prev.map(log => log.id === id ? { ...log, status: 'exited', exitTime: new Date().toLocaleTimeString() } : log));
    setEmployees(prev => prev.filter(emp => emp.id !== id));
  };

  const handleAskAI = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsAiThinking(true);
    try {
      const res = await getHRPolicyAnswer(userMsg);
      setChatMessages(prev => [...prev, { role: 'ai', text: res.text }]);
    } catch (e: any) {
      setChatMessages(prev => [...prev, { role: 'ai', text: "Service connection timeout. Please check uplink." }]);
    } finally {
      setIsAiThinking(false);
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
    { id: 'tracking', label: 'Asset Tracking', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z' },
    { id: 'canteen', label: 'Dining Services', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 'safety', label: 'Safety Protocols', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] transition-colors duration-500 text-[var(--text-main)] overflow-hidden">
      <style>{`
        :root { --primary: #EA580C; --bg-main: #F8FAFC; --bg-sidebar: #FFFFFF; --bg-surface: #FFFFFF; --text-main: #0F172A; --accent: #3b82f6; --border-color: #E2E8F0; }
        .bg-custom-primary { background-color: var(--primary); }
        .bg-custom-surface { background-color: var(--bg-surface); }
        .bg-custom-sidebar { background-color: var(--bg-sidebar); }
        .text-custom-primary { color: var(--primary); }
        .border-custom { border-color: var(--border-color); }
      `}</style>

      {/* Header */}
      <nav className="h-20 bg-custom-sidebar border-b border-custom px-10 flex items-center justify-between sticky top-0 z-[100] shadow-sm">
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-custom-primary rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-black text-xl">V</span>
            </div>
            <div>
              <h1 className="text-slate-900 font-black text-lg leading-none tracking-tight">V-GUARD</h1>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Industrial Suite</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                  activeTab === item.id ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={item.icon} /></svg>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="bg-slate-100 p-1 rounded-xl flex border border-slate-200">
            {Object.values(AppTheme).map(t => (
              <button 
                key={t}
                onClick={() => setTheme(t)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${theme === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {t.split(' ')[0]}
              </button>
            ))}
          </div>
          <button onClick={() => setAiChatOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl font-bold text-sm hover:bg-blue-100 transition-all border border-blue-100">
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             Ask AI
          </button>
        </div>
      </nav>

      <main className="flex-1 overflow-auto p-10 flex flex-col gap-10">
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 h-full">
            <div className="lg:col-span-2 flex flex-col gap-10">
              <div className="flex flex-col gap-2">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Facility Overview</h2>
                <p className="text-slate-500 font-medium">Real-time node metrics and system health monitoring.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                  { label: 'Site Population', value: employees.length, sub: 'Active Personnel' },
                  { label: 'Visitor Count', value: employees.filter(e => e.dept === Department.VISITOR).length, sub: 'External Guests' },
                  { label: 'Safety Index', value: '98.5%', sub: 'Zero Incident Goal' },
                  { label: 'Monitoring Status', value: 'Live', sub: 'All Nodes Connected' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white p-8 rounded-[2.5rem] border border-custom shadow-sm hover:shadow-md transition-all">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{stat.label}</p>
                    <p className="text-4xl font-black text-slate-900 tracking-tighter mb-1">{stat.value}</p>
                    <p className="text-xs font-bold text-slate-400">{stat.sub}</p>
                  </div>
                ))}
              </div>
              <div className="flex-1 bg-white rounded-[2.5rem] border border-custom p-10 flex flex-col gap-4">
                 <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Facility Load Signal</h4>
                 <div className="flex-1 bg-slate-50 rounded-3xl border border-dashed border-slate-200 flex items-center justify-center">
                   <p className="font-black uppercase tracking-[0.5em] text-slate-300 text-xs">Real-Time Data Feed Active</p>
                 </div>
              </div>
            </div>

            {/* NEW: Visitor Quick Entry Column */}
            <div className="flex flex-col gap-10">
              <div className="bg-white p-10 rounded-[3rem] border border-custom shadow-xl flex flex-col gap-8">
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Visitor Quick Entry</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Automated Spatial Injection</p>
                </div>
                
                <form onSubmit={handleQuickRegister} className="flex flex-col gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-black text-slate-500 uppercase px-1">Visitor Full Name</label>
                    <input 
                      required
                      value={quickVisitor.name}
                      onChange={e => setQuickVisitor({...quickVisitor, name: e.target.value})}
                      className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:border-[var(--primary)] transition-all" 
                      placeholder="e.g. Michael Chen"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-black text-slate-500 uppercase px-1">Whom to Meet</label>
                    <input 
                      required
                      value={quickVisitor.host}
                      onChange={e => setQuickVisitor({...quickVisitor, host: e.target.value})}
                      className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:border-[var(--primary)] transition-all" 
                      placeholder="e.g. Rajesh Kumar (Admin)"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-black text-slate-500 uppercase px-1">Check-in Timing</label>
                    <input 
                      type="time"
                      value={quickVisitor.time}
                      onChange={e => setQuickVisitor({...quickVisitor, time: e.target.value})}
                      className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:border-[var(--primary)] transition-all" 
                    />
                  </div>
                  <button type="submit" className="bg-custom-primary text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:brightness-110 shadow-lg shadow-orange-500/20 active:scale-95 transition-all mt-4">
                    Register & Track
                  </button>
                </form>
              </div>

              <div className="flex-1 bg-white p-8 rounded-[3rem] border border-custom overflow-hidden flex flex-col">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 px-2">Recently Seen</h4>
                <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
                  {activityFeed.map((item, idx) => (
                    <div key={idx} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${item.type === 'visitor' ? 'bg-rose-500' : 'bg-blue-500'}`}></div>
                        <span className="text-[11px] font-bold text-slate-600 group-hover:text-slate-900 transition-colors">{item.text}</span>
                      </div>
                      <span className="text-[9px] font-bold text-slate-400 font-mono">{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'tracking' && (
          <div className="flex-1 flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Asset Management</h2>
              <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Live Coordinate System</p>
            </div>
            <TrackingMap employees={employees} emergencyZoneId={null} activityFeed={activityFeed} />
          </div>
        )}
        
        {activeTab === 'canteen' && (
          <div className="flex-1">
            <CanteenOrdering />
          </div>
        )}
        
        {activeTab === 'safety' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
             <div className="w-24 h-24 bg-orange-100 text-orange-600 rounded-3xl flex items-center justify-center mb-6">
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
             </div>
             <h2 className="text-2xl font-black text-slate-900">Safety Control Center</h2>
             <p className="text-slate-500 max-w-md mx-auto mt-4 font-medium">Automated safety detection and PPE compliance monitoring is currently running in background analysis mode.</p>
          </div>
        )}
      </main>

      {/* AI Flyout */}
      {aiChatOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-end p-8 pointer-events-none">
           <div className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm pointer-events-auto" onClick={() => setAiChatOpen(false)}></div>
           <div className="w-full lg:w-[450px] h-[85vh] bg-white border border-slate-200 shadow-2xl rounded-[3rem] flex flex-col relative pointer-events-auto animate-slide-up overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                       <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <div>
                      <span className="text-slate-900 font-black text-lg tracking-tight block leading-none">V-Neural</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Link</span>
                    </div>
                 </div>
                 <button onClick={() => setAiChatOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar bg-white">
                 {chatMessages.map((msg, idx) => (
                   <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] px-5 py-3 rounded-2xl text-sm font-bold shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200'}`}>
                         {msg.text}
                      </div>
                   </div>
                 ))}
                 {isAiThinking && <div className="flex items-center gap-2 text-blue-500 text-[10px] font-black animate-pulse uppercase tracking-widest"><span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>Processing...</div>}
              </div>
              <div className="p-8 bg-slate-50 border-t border-slate-100">
                 <div className="flex gap-3">
                    <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleAskAI()} placeholder="Search HR policies or safety rules..." className="flex-1 bg-white border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 outline-none focus:border-blue-500 shadow-sm transition-all" />
                    <button onClick={handleAskAI} className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 active:scale-95 transition-all"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg></button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
