import React from 'react';
import { Calendar, Clock, AlertCircle } from 'lucide-react';

export default function LeaveBalanceCards({ balances, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse h-28" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {balances.map(b => (
        <div key={b.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 relative overflow-hidden">
          <div className="h-1.5 absolute top-0 left-0 right-0" style={{ backgroundColor: b.colorCode }} />
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500">{b.leaveTypeName}</span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{b.leaveTypeCode}</span>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900">{b.available}</span>
            <span className="text-xs text-slate-500 font-semibold">/ {b.total_allocated} Days Available</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Used: <strong className="text-slate-700">{b.used_days}d</strong></span>
            <span>Pending: <strong className="text-amber-600">{b.pending_days}d</strong></span>
          </div>
        </div>
      ))}
    </div>
  );
}
