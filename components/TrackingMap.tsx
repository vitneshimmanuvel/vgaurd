
import React, { useState, useRef, useMemo } from 'react';
import { ZONES, DEPT_COLORS } from '../constants';
import { Employee, Department, Gender } from '../types';

interface TrackingMapProps {
  employees: Employee[];
  emergencyZoneId: string | null;
  activityFeed: {id: string, text: string, time: string, type: string}[];
}

const TrackingMap: React.FC<TrackingMapProps> = ({ employees, emergencyZoneId, activityFeed }) => {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [hoveredEmployeeId, setHoveredEmployeeId] = useState<string | null>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  
  // Filter States
  const [filterDepts, setFilterDepts] = useState<Set<Department>>(new Set(Object.values(Department)));
  const [filterGenders, setFilterGenders] = useState<Set<Gender>>(new Set(['Male', 'Female', 'Other']));
  const [showVisitors, setShowVisitors] = useState(true);
  const [showEmployees, setShowEmployees] = useState(true);

  const lastPointerPos = useRef({ x: 0, y: 0 });
  const mapRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const ZOOM_STEP = 1.2;
  const PAN_SPEED = 40;

  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const isVisitor = emp.dept === Department.VISITOR;
      if (isVisitor && !showVisitors) return false;
      if (!isVisitor && !showEmployees) return false;
      if (!filterDepts.has(emp.dept)) return false;
      if (!filterGenders.has(emp.gender)) return false;
      return true;
    });
  }, [employees, filterDepts, filterGenders, showVisitors, showEmployees]);

  const toggleDept = (dept: Department) => {
    const next = new Set(filterDepts);
    if (next.has(dept)) next.delete(dept);
    else next.add(dept);
    setFilterDepts(next);
  };

  const toggleGender = (gender: Gender) => {
    const next = new Set(filterGenders);
    if (next.has(gender)) next.delete(gender);
    else next.add(gender);
    setFilterGenders(next);
  };

  const applyZoom = (factor: number, centerX?: number, centerY?: number) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const cx = centerX ?? rect.width / 2;
    const cy = centerY ?? rect.height / 2;
    const newScale = Math.min(Math.max(transform.scale * factor, 0.4), 6);
    const pointX = (cx - transform.x) / transform.scale;
    const pointY = (cy - transform.y) / transform.scale;
    setTransform({ x: cx - pointX * newScale, y: cy - pointY * newScale, scale: newScale });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const rect = mapRef.current!.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    applyZoom(Math.pow(1.1, -e.deltaY / 100), mouseX, mouseY);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setTransform(t => ({ ...t, x: t.x + PAN_SPEED }));
    if (e.key === 'ArrowRight') setTransform(t => ({ ...t, x: t.x - PAN_SPEED }));
    if (e.key === 'ArrowUp') setTransform(t => ({ ...t, y: t.y + PAN_SPEED }));
    if (e.key === 'ArrowDown') setTransform(t => ({ ...t, y: t.y - PAN_SPEED }));
    if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) { e.preventDefault(); applyZoom(ZOOM_STEP); }
    if ((e.ctrlKey || e.metaKey) && e.key === '-') { e.preventDefault(); applyZoom(1 / ZOOM_STEP); }
    if ((e.ctrlKey || e.metaKey) && e.key === '0') { e.preventDefault(); setTransform({ x: 0, y: 0, scale: 1 }); }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    lastPointerPos.current = { x: e.clientX, y: e.clientY };
    (e.target as Element).setPointerCapture(e.pointerId);
    containerRef.current?.focus();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setTransform(prev => ({ ...prev, x: prev.x + (e.clientX - lastPointerPos.current.x), y: prev.y + (e.clientY - lastPointerPos.current.y) }));
    lastPointerPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as Element).releasePointerCapture(e.pointerId);
  };

  const zoneOccupancy = useMemo(() => {
    return ZONES.reduce((acc, zone) => {
      acc[zone.id] = filteredEmployees.filter(emp => emp.location.zone === zone.id).length;
      return acc;
    }, {} as Record<string, number>);
  }, [filteredEmployees]);

  return (
    <div className="flex flex-col gap-8 h-[900px] animate-slide-up">
      {/* Filtering HUD */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-wrap items-center gap-10">
        <div className="flex flex-col gap-3">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Personnel Type</span>
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button onClick={() => setShowEmployees(!showEmployees)} className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${showEmployees ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Staff</button>
            <button onClick={() => setShowVisitors(!showVisitors)} className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${showVisitors ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Guest</button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Organizational Node (Color Coded)</span>
          <div className="flex flex-wrap gap-2">
            {Object.values(Department).map((dept) => (
              <button 
                key={dept} 
                onClick={() => toggleDept(dept)}
                style={{ 
                  borderColor: filterDepts.has(dept) ? DEPT_COLORS[dept] : '#E2E8F0',
                  backgroundColor: filterDepts.has(dept) ? `${DEPT_COLORS[dept]}10` : 'transparent',
                  color: filterDepts.has(dept) ? DEPT_COLORS[dept] : '#94A3B8'
                }}
                className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-tight border-2 transition-all hover:brightness-95 active:scale-95"
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Gender Identity</span>
          <div className="flex gap-2">
            {(['Male', 'Female'] as Gender[]).map((gender) => (
              <button 
                key={gender}
                onClick={() => toggleGender(gender)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border-2 ${filterGenders.has(gender) ? 'bg-slate-900 border-slate-900 text-white shadow-md' : 'bg-white border-slate-100 text-slate-300 hover:border-slate-200'}`}
              >
                {gender === 'Male' ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 flex-1">
        {/* Sidebar Metrics Terminal */}
        <div className="w-full lg:w-80 flex flex-col gap-6 shrink-0">
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Matrix Health</p>
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-500">Filtered View</span>
                <span className="text-lg font-black text-slate-900 tracking-tight">{filteredEmployees.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-500">Node Population</span>
                <span className="text-lg font-black text-slate-400 opacity-40">{employees.length}</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-6 relative shadow-inner">
                <div 
                  className="h-full bg-[var(--primary)] transition-all duration-1000" 
                  style={{ width: `${(filteredEmployees.length / employees.length) * 100}%` }}
                ></div>
                <div className="absolute inset-0 shimmer opacity-30"></div>
              </div>
            </div>
          </div>

          <div className="flex-1 bg-white border border-slate-200 rounded-[2.5rem] p-8 flex flex-col overflow-hidden shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h4 className="text-[10px] font-black text-[var(--primary)] uppercase tracking-widest">Real-Time Events</h4>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
              {activityFeed.length === 0 && <p className="text-xs font-bold text-slate-300 italic py-10">Waiting for sensor uplink...</p>}
              {activityFeed.map((log) => (
                <div key={log.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-slate-200 transition-colors animate-in slide-in-from-left-4">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-lg ${log.type === 'visitor' ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'}`}>{log.type}</span>
                    <span className="text-[9px] font-bold text-slate-400 font-mono tracking-tighter">{log.time}</span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-600 leading-snug">{log.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Primary Map Viewport */}
        <div 
          ref={containerRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`flex-1 bg-slate-50 rounded-[3.5rem] border transition-all duration-500 relative overflow-hidden shadow-inner group/map outline-none ${
            isFocused ? 'border-[var(--primary)] ring-8 ring-[var(--primary)]/5' : 'border-slate-200'
          }`}
        >
          <div className={`w-full h-full relative cursor-crosshair select-none ${isDragging ? 'cursor-grabbing' : ''}`}>
            <svg ref={mapRef} width="100%" height="100%" viewBox="0 0 800 500" className="w-full h-full" onWheel={handleWheel} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}>
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E2E8F0" strokeWidth="1"/></pattern>
                <filter id="marker-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`} className="transition-transform duration-300 ease-out">
                {ZONES.map((zone) => (
                  <g key={zone.id}>
                    <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="20" className="fill-white stroke-slate-200 stroke-[2] transition-all hover:stroke-[var(--primary)] hover:shadow-xl" />
                    <text x={zone.x + 16} y={zone.y + 28} className="text-[10px] font-black uppercase tracking-widest fill-slate-300">{zone.name}</text>
                    <g transform={`translate(${zone.x + zone.w - 45}, ${zone.y + 12})`}>
                      <rect width="32" height="18" rx="8" className="fill-slate-100 stroke-slate-200" />
                      <text x="16" y="12" textAnchor="middle" className="text-[10px] font-black fill-[var(--primary)]">{zoneOccupancy[zone.id] || 0}</text>
                    </g>
                  </g>
                ))}
                {filteredEmployees.map((emp) => {
                  const isActive = selectedEmployee?.id === emp.id;
                  const isHovered = hoveredEmployeeId === emp.id;
                  const isVisitor = emp.dept === Department.VISITOR;
                  
                  return (
                    <g key={emp.id} className="cursor-pointer group/node animate-in fade-in zoom-in duration-300" 
                      onClick={(e) => { e.stopPropagation(); setSelectedEmployee(emp); }}
                      onMouseEnter={() => setHoveredEmployeeId(emp.id)}
                      onMouseLeave={() => setHoveredEmployeeId(null)}
                    >
                      <g className={`transition-all duration-300 ${isActive || isHovered ? 'opacity-100 translate-y-[-5px]' : 'opacity-80 translate-y-0'}`}>
                          <rect x={emp.location.x - 35} y={emp.location.y - 40} width="70" height="20" rx="6" className={`fill-white stroke-slate-200 transition-all ${isActive ? 'stroke-[var(--primary)] shadow-lg' : 'shadow-sm'}`} />
                          <text x={emp.location.x} y={emp.location.y - 27} textAnchor="middle" className="text-[9px] font-black uppercase fill-slate-900 tracking-tighter">{emp.name.split(' ')[0]}</text>
                      </g>
                      {isVisitor ? (
                        <rect 
                          x={emp.location.x - (isActive ? 8 : 6)} 
                          y={emp.location.y - (isActive ? 8 : 6)} 
                          width={isActive ? 16 : 12} 
                          height={isActive ? 16 : 12} 
                          transform={`rotate(45, ${emp.location.x}, ${emp.location.y})`}
                          fill={DEPT_COLORS[emp.dept]} 
                          className={`stroke-white marker-transition transition-all duration-700 ${isActive ? 'stroke-[3] shadow-xl' : 'stroke-[2]'}`} 
                          filter={isActive ? 'url(#marker-glow)' : ''} 
                        />
                      ) : (
                        <circle 
                          cx={emp.location.x} 
                          cy={emp.location.y} 
                          r={isActive ? "10" : "6"} 
                          fill={DEPT_COLORS[emp.dept]} 
                          className={`stroke-white marker-transition transition-all duration-700 ${isActive ? 'stroke-[3] shadow-xl' : 'stroke-[2]'}`} 
                          filter={isActive ? 'url(#marker-glow)' : ''} 
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Map Control HUD */}
          <div className="absolute top-10 left-10 z-20">
            <div className="bg-white shadow-xl px-6 py-3 rounded-[1.25rem] border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-4">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
              Spatial Matrix Analysis
            </div>
          </div>
          <div className="absolute bottom-10 right-10 z-20 flex flex-col gap-3">
              <button onClick={() => applyZoom(ZOOM_STEP)} className="w-14 h-14 bg-white text-slate-900 rounded-[1.25rem] border border-slate-200 hover:bg-slate-50 font-black shadow-lg transition-all active:scale-90">+</button>
              <button onClick={() => applyZoom(1 / ZOOM_STEP)} className="w-14 h-14 bg-white text-slate-900 rounded-[1.25rem] border border-slate-200 hover:bg-slate-50 font-black shadow-lg transition-all active:scale-90">-</button>
              <button onClick={() => setTransform({x: 0, y: 0, scale: 1})} className="w-14 h-14 bg-white text-slate-900 rounded-[1.25rem] border border-slate-200 hover:bg-slate-50 flex items-center justify-center shadow-lg transition-all active:scale-90"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg></button>
          </div>
        </div>

        {/* Personnel Detail HUD */}
        {selectedEmployee && (
          <div className="w-full lg:w-[420px] bg-white rounded-[3.5rem] border border-slate-200 overflow-hidden flex flex-col shadow-2xl animate-in slide-in-from-right-10 duration-700">
            <div className="p-12 border-b border-slate-100 bg-slate-50/50 relative">
              <button onClick={() => setSelectedEmployee(null)} className="absolute top-10 right-10 w-10 h-10 flex items-center justify-center bg-white border border-slate-200 rounded-[1.25rem] text-slate-400 hover:text-slate-900 transition-all shadow-sm"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></button>
              <div className="flex flex-col gap-8">
                  <div className="w-24 h-24 rounded-[2rem] overflow-hidden border-4 border-white shadow-2xl bg-white p-1">
                    <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${selectedEmployee.name}&backgroundColor=${DEPT_COLORS[selectedEmployee.dept].replace('#', '')}`} alt="Bio-Avatar" className="w-full h-full object-cover rounded-[1.75rem]" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-none">{selectedEmployee.name}</h3>
                    <div className="flex items-center gap-3 mt-4">
                        <p className="text-[11px] font-black text-[var(--primary)] uppercase tracking-widest">{selectedEmployee.id}</p>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Link</span>
                    </div>
                  </div>
              </div>
            </div>
            
            <div className="flex-1 p-12 space-y-12 overflow-y-auto no-scrollbar">
                <div className="space-y-10">
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Sensor Analysis</p>
                  
                  {/* VISITOR SPECIFIC INFO */}
                  {selectedEmployee.dept === Department.VISITOR && (selectedEmployee as any).meetingWith && (
                    <div className="flex items-start gap-6 group">
                        <div className="w-14 h-14 rounded-[1.5rem] bg-rose-50 flex items-center justify-center text-rose-500 shrink-0 border border-rose-100 transition-all">
                          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                        </div>
                        <div className="text-left py-1">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Meeting Assignment</span>
                          <span className="block text-lg font-black text-rose-600 tracking-tight mt-1">{(selectedEmployee as any).meetingWith}</span>
                        </div>
                    </div>
                  )}

                  {[
                    { label: 'Operational Unit', value: selectedEmployee.dept, icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5' },
                    { label: 'Current Sector', value: ZONES.find(z => z.id === selectedEmployee.location.zone)?.name || 'Facility Transit', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z' },
                    { label: 'Signal Strength', value: 'Excellent (-42dBm)', icon: 'M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0' },
                    { label: 'Last Telemetry', value: selectedEmployee.lastSeen, icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' }
                  ].map((field) => (
                    <div key={field.label} className="flex items-start gap-6 group">
                        <div className="w-14 h-14 rounded-[1.5rem] bg-slate-50 flex items-center justify-center text-slate-400 shrink-0 border border-slate-100 transition-all group-hover:bg-slate-900 group-hover:text-white group-hover:shadow-lg">
                          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d={field.icon} /></svg>
                        </div>
                        <div className="text-left py-1">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{field.label}</span>
                          <span className="block text-lg font-black text-slate-800 tracking-tight mt-1">{field.value}</span>
                        </div>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100 flex flex-col gap-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol Status</p>
                  <div className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                      <span className="text-sm font-bold text-slate-700">Safety Compliance: Verified</span>
                  </div>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackingMap;
