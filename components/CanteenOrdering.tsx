
import React, { useState } from 'react';
import { MEALS } from '../constants';
import { Order, Shift } from '../types';

const CanteenOrdering: React.FC = () => {
  const [selectedShift, setSelectedShift] = useState<Shift>(Shift.SHIFT_1);
  const [selectedMeal, setSelectedMeal] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [showToken, setShowToken] = useState<string | null>(null);

  const handlePlaceOrder = () => {
    if (!selectedMeal) return;
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      employeeId: 'VG-ADMIN',
      mealId: selectedMeal,
      shift: selectedShift,
      token: `TKN-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending'
    };
    setOrders([newOrder, ...orders]);
    setShowToken(newOrder.token);
    setSelectedMeal(null);
  };

  return (
    <div className="space-y-12 animate-slide-up max-w-6xl mx-auto">
      <div className="flex overflow-x-auto gap-4 pb-2 no-scrollbar">
        {Object.values(Shift).map((shift) => (
          <button
            key={shift}
            onClick={() => setSelectedShift(shift)}
            className={`flex-none px-8 py-5 rounded-[1.75rem] border-2 transition-all text-left group ${
              selectedShift === shift 
                ? 'border-[var(--primary)] bg-[var(--primary)]/5 text-slate-900 shadow-sm' 
                : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
            }`}
          >
            <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-1">Service Window</p>
            <p className={`font-black text-sm whitespace-nowrap ${selectedShift === shift ? 'text-[var(--primary)]' : ''}`}>{shift.split('(')[0].trim()}</p>
          </button>
        ))}
      </div>

      <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">Select Cuisine Node</h3>
            <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Available for {selectedShift.split('(')[0].trim()}</p>
          </div>
          <span className="w-fit text-[10px] bg-emerald-50 text-emerald-600 px-5 py-2 rounded-full uppercase tracking-widest font-black border border-emerald-100">Quality Verified</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {MEALS.map((meal) => (
            <div 
              key={meal.id}
              onClick={() => setSelectedMeal(meal.id)}
              className={`relative cursor-pointer group p-8 rounded-[2rem] border-2 transition-all flex justify-between items-center ${
                selectedMeal === meal.id ? 'border-[var(--primary)] bg-[var(--primary)]/[0.03] shadow-md' : 'border-slate-100 bg-slate-50/30 hover:border-slate-200'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase ${meal.type === 'Veg' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{meal.type}</span>
                </div>
                <p className="font-black text-slate-800 text-lg tracking-tight">{meal.name}</p>
              </div>
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${selectedMeal === meal.id ? 'bg-[var(--primary)] border-[var(--primary)] shadow-lg shadow-[var(--primary)]/20' : 'border-slate-200 bg-white'}`}>
                {selectedMeal === meal.id && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
              </div>
            </div>
          ))}
        </div>

        <button
          disabled={!selectedMeal}
          onClick={handlePlaceOrder}
          className={`w-full mt-12 py-6 rounded-[2rem] font-black tracking-[0.2em] transition-all shadow-xl active:scale-95 text-sm uppercase ${
            selectedMeal ? 'bg-custom-primary text-white hover:brightness-110 shadow-[var(--primary)]/10' : 'bg-slate-100 text-slate-300 cursor-not-allowed border border-slate-200'
          }`}
        >
          GENERATE DINING TOKEN
        </button>
      </div>

      {showToken && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[110] p-6 animate-fade-in">
          <div className="bg-white rounded-[4rem] p-12 max-w-sm w-full text-center shadow-2xl relative border-[12px] border-slate-50 overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-4 bg-custom-primary"></div>
             <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner"><svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" /></svg></div>
             <h4 className="text-2xl font-black text-slate-900 tracking-tight">V-GUARD TOKEN</h4>
             <div className="bg-slate-900 text-white p-10 rounded-[3rem] my-10 shadow-2xl">
                <div className="w-full aspect-square bg-white rounded-2xl mb-8 flex items-center justify-center p-6">
                   <div className="w-full h-full bg-slate-900 grid grid-cols-5 gap-1.5 p-2">
                      {Array(25).fill(0).map((_, i) => <div key={i} className={`rounded-sm ${Math.random() > 0.4 ? 'bg-white' : 'bg-transparent'}`}></div>)}
                   </div>
                </div>
                <p className="text-5xl font-black tracking-[0.1em] text-[var(--primary)]">{showToken}</p>
             </div>
             <button onClick={() => setShowToken(null)} className="w-full py-5 bg-slate-100 text-slate-900 rounded-[1.75rem] font-black tracking-widest uppercase text-xs hover:bg-slate-200 transition-all">Acknowledge Receipt</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CanteenOrdering;
