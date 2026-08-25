import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function AnnualLeaveCalendar({ year, requests, holidays, onYearChange }) {
  // Map requests and holidays into date lookup
  const dateMap = {};

  (holidays || []).forEach(h => {
    dateMap[h.date] = { type: 'HOLIDAY', name: h.name, color: '#3b82f6' };
  });

  (requests || []).forEach(r => {
    const start = new Date(r.startDate + 'T00:00:00');
    const end   = new Date(r.endDate   + 'T00:00:00');
    const cur   = new Date(start);
    while (cur <= end) {
      const ds = cur.toISOString().split('T')[0];
      // Only set if not already a holiday
      if (!dateMap[ds] || dateMap[ds].type !== 'HOLIDAY') {
        dateMap[ds] = {
          type: 'LEAVE',
          status: r.status,
          leaveType: r.leaveType,
          color: r.colorCode
        };
      }
      cur.setDate(cur.getDate() + 1);
    }
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
      {/* Calendar Header with Year Switcher */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-black text-slate-900">Annual Leave Visual Calendar</h3>
          <p className="text-xs text-slate-500 mt-0.5">Overview of your approved leaves, pending requests, and public holidays</p>
        </div>
        <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
          <button onClick={() => onYearChange(year - 1)} className="p-1 rounded-lg hover:bg-slate-200 text-slate-600">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-black text-slate-800 px-2">{year}</span>
          <button onClick={() => onYearChange(year + 1)} className="p-1 rounded-lg hover:bg-slate-200 text-slate-600">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Color Legend */}
      <div className="flex flex-wrap gap-4 mb-6 text-xs font-semibold text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
          <span>Approved Paid Leave</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 rounded-full bg-amber-500"></span>
          <span>Pending Request</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 rounded-full bg-blue-500"></span>
          <span>Public Holiday</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 rounded-full bg-slate-300"></span>
          <span>Weekend</span>
        </div>
      </div>

      {/* 12-Month Multi-Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {MONTH_NAMES.map((mName, mIdx) => {
          const firstDay = new Date(year, mIdx, 1).getDay();
          const daysInMonth = new Date(year, mIdx + 1, 0).getDate();

          return (
            <div key={mName} className="bg-slate-50/50 rounded-xl p-3.5 border border-slate-100">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-2 text-center">{mName}</h4>
              
              <div className="grid grid-cols-7 gap-1 text-[10px] font-bold text-slate-400 text-center mb-1">
                <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
              </div>

              <div className="grid grid-cols-7 gap-1">
                {/* Empty padding days */}
                {[...Array(firstDay)].map((_, i) => (
                  <div key={`emp-${i}`} className="h-6" />
                ))}

                {/* Days of month */}
                {[...Array(daysInMonth)].map((_, i) => {
                  const dayNum = i + 1;
                  const dateStr = `${year}-${String(mIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                  const dayOfWeek = new Date(year, mIdx, dayNum).getDay();
                  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                  const entry = dateMap[dateStr];

                  let styleClass = 'bg-white text-slate-700 hover:bg-slate-200';
                  let titleStr = '';

                  if (entry) {
                    if (entry.type === 'HOLIDAY') {
                      styleClass = 'bg-blue-500 text-white font-bold shadow-sm';
                      titleStr = `Holiday: ${entry.name}`;
                    } else if (entry.type === 'LEAVE') {
                      if (entry.status === 'APPROVED') {
                        styleClass = 'bg-emerald-500 text-white font-bold shadow-sm';
                        titleStr = `Approved ${entry.leaveType}`;
                      } else if (entry.status === 'PENDING') {
                        styleClass = 'bg-amber-400 text-slate-900 font-bold shadow-sm';
                        titleStr = `Pending ${entry.leaveType}`;
                      }
                    }
                  } else if (isWeekend) {
                    styleClass = 'bg-slate-200/70 text-slate-400 font-medium';
                  }

                  return (
                    <div
                      key={dayNum}
                      title={titleStr || dateStr}
                      className={`h-6 rounded-md flex items-center justify-center text-xs transition-colors cursor-pointer ${styleClass}`}
                    >
                      {dayNum}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
