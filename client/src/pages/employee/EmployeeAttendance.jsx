import React, { useState, useEffect, useCallback } from 'react';
import { attendanceApi } from '../../api/attendanceApi';
import CheckInOutWidget from '../../components/attendance/CheckInOutWidget';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

function formatTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function EmployeeAttendance() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year,  setYear]  = useState(now.getFullYear());
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  const load = useCallback(async () => {
    try { setLoading(true); const r = await attendanceApi.getMyAttendance({ month, year }); setData(r.data.data); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  }, [month, year, tick]);

  useEffect(() => { load(); }, [load]);

  const prevMonth = () => { if (month === 1) { setMonth(12); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => {
    const n = new Date(); if (year > n.getFullYear() || (year === n.getFullYear() && month >= n.getMonth() + 1)) return;
    if (month === 12) { setMonth(1); setYear(y => y + 1); } else setMonth(m => m + 1);
  };

  const monthLabel = new Date(year, month - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' });
  const isCurrentMonth = month === (now.getMonth() + 1) && year === now.getFullYear();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-black text-slate-900">My Attendance</h1>
        {/* Month Navigator */}
        <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm">
          <button onClick={prevMonth} className="p-1 rounded-lg hover:bg-slate-100 transition-colors text-slate-600">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-bold text-slate-800 px-2 min-w-[140px] text-center">{monthLabel}</span>
          <button onClick={nextMonth} disabled={isCurrentMonth}
            className="p-1 rounded-lg hover:bg-slate-100 transition-colors text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Check-In/Out Widget — only on current month */}
        {isCurrentMonth && (
          <div className="lg:col-span-1">
            <CheckInOutWidget onStatusChange={() => setTick(t => t + 1)} />
          </div>
        )}

        {/* Monthly Stats */}
        <div className={isCurrentMonth ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Days Present',    value: data?.presentCount ?? 0,                   color: 'border-emerald-200', text: 'text-emerald-700' },
              { label: 'Leave Days',      value: data?.leaveCount ?? 0,                     color: 'border-sky-200',     text: 'text-sky-700' },
              { label: 'Working Days',    value: data?.totalWorkingDays ?? 0,               color: 'border-slate-200',   text: 'text-slate-700' },
              { label: 'Total Work Hrs',  value: `${data?.totalWorkHours ?? 0}h`,           color: 'border-brand-200',   text: 'text-brand-700' },
            ].map(({ label, value, color, text }) => (
              <div key={label} className={`bg-white rounded-2xl border shadow-sm p-4 ${color}`}>
                <p className={`text-2xl font-black ${text}`}>{loading ? '—' : value}</p>
                <p className="text-xs font-semibold text-slate-600 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-sm font-black text-slate-800">Attendance Records — {monthLabel}</h3>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mx-auto" />
          </div>
        ) : !data?.records?.length ? (
          <div className="p-12 text-center">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-500">No attendance records for {monthLabel}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['Date', 'Day', 'Check In', 'Check Out', 'Work Hours', 'Extra Hours', 'Status'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.records.map(r => {
                  const d = new Date(r.date);
                  const isToday = r.date === new Date().toISOString().split('T')[0];
                  return (
                    <tr key={r.id} className={`hover:bg-slate-50 transition-colors ${isToday ? 'bg-brand-50/40' : ''}`}>
                      <td className="px-5 py-3 font-semibold text-slate-800 whitespace-nowrap">
                        {d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        {isToday && <span className="ml-2 text-[10px] font-black text-brand-700 bg-brand-100 px-1.5 py-0.5 rounded-full">TODAY</span>}
                      </td>
                      <td className="px-5 py-3 text-slate-500">{d.toLocaleDateString('en-IN', { weekday: 'short' })}</td>
                      <td className="px-5 py-3 font-mono text-slate-700">{formatTime(r.check_in)}</td>
                      <td className="px-5 py-3 font-mono text-slate-700">{formatTime(r.check_out)}</td>
                      <td className="px-5 py-3">
                        <span className={`font-bold ${Number(r.work_hours) >= 8 ? 'text-emerald-600' : Number(r.work_hours) >= 6 ? 'text-amber-600' : 'text-slate-700'}`}>
                          {Number(r.work_hours || 0).toFixed(2)}h
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        {Number(r.extra_hours) > 0
                          ? <span className="font-bold text-amber-600">+{Number(r.extra_hours).toFixed(2)}h</span>
                          : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          r.check_out  ? 'bg-slate-100 text-slate-700'
                        : r.check_in   ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                        }`}>
                          {r.check_out ? 'Completed' : r.check_in ? 'In Office' : 'Absent'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
