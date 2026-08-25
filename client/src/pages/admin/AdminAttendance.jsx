import React, { useState, useEffect, useCallback } from 'react';
import { attendanceApi } from '../../api/attendanceApi';
import { employeeApi }   from '../../api/employeeApi';
import StatusIndicator from '../../components/common/StatusIndicator';
import { ChevronLeft, ChevronRight, Search, Filter, Users, Clock } from 'lucide-react';

function formatTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function AdminAttendance() {
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [departments, setDepartments] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    employeeApi.getDepartments().then(r => setDepartments(r.data.data || [])).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const params = { date: selectedDate };
      if (search)     params.search       = search;
      if (deptFilter) params.departmentId = deptFilter;
      const r = await attendanceApi.getAll(params);
      setData(r.data.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }, [selectedDate, search, deptFilter]);

  useEffect(() => { load(); }, [load]);

  const shiftDate = (days) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    const newDate = d.toISOString().split('T')[0];
    if (newDate <= today) setSelectedDate(newDate);
  };

  const isToday = selectedDate === today;
  const displayDate = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  const records     = data?.records || [];
  const presentCount    = records.filter(r => r.liveStatus === 'PRESENT').length;
  const checkedOutCount = records.filter(r => r.liveStatus === 'CHECKED_OUT').length;
  const onLeaveCount    = records.filter(r => r.liveStatus === 'ON_LEAVE').length;
  const absentCount     = records.filter(r => r.liveStatus === 'ABSENT').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900">Attendance</h1>
        <p className="text-sm text-slate-500 mt-0.5">Track employee attendance and working hours</p>
      </div>

      {/* Date Navigator — Screenshot: Previous < Today > Next */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-5 py-4 flex items-center justify-between">
        <button onClick={() => shiftDate(-1)}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-xl hover:bg-slate-100 text-sm font-bold text-slate-600 transition-colors">
          <ChevronLeft className="w-4 h-4" /><span>Previous</span>
        </button>

        <div className="text-center">
          <div className="flex items-center space-x-2">
            <input type="date" value={selectedDate} max={today}
              onChange={e => setSelectedDate(e.target.value)}
              className="text-sm font-bold text-slate-800 bg-transparent border-0 focus:outline-none cursor-pointer text-center" />
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{displayDate}</p>
          {isToday && <span className="text-[10px] font-black text-brand-700 bg-brand-100 px-2 py-0.5 rounded-full">TODAY</span>}
        </div>

        <button onClick={() => shiftDate(1)} disabled={isToday}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-xl hover:bg-slate-100 text-sm font-bold text-slate-600 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
          <span>Next</span><ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Headcount Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Present',     count: presentCount,    color: 'border-emerald-200 text-emerald-700 bg-emerald-50' },
          { label: 'Checked Out', count: checkedOutCount, color: 'border-slate-200 text-slate-700 bg-slate-50' },
          { label: 'On Leave',    count: onLeaveCount,    color: 'border-sky-200 text-sky-700 bg-sky-50' },
          { label: 'Absent',      count: absentCount,     color: 'border-amber-200 text-amber-700 bg-amber-50' },
        ].map(({ label, count, color }) => (
          <div key={label} className={`rounded-2xl border p-4 ${color}`}>
            <p className="text-2xl font-black">{loading ? '—' : count}</p>
            <p className="text-xs font-semibold mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Search + Filter Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search employees..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm" />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
            className="pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none cursor-pointer shadow-sm">
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-800">
            Attendance Sheet — {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </h3>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">{records.length} employees</span>
        </div>

        {loading ? (
          <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mx-auto" /></div>
        ) : !records.length ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-500">No records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['Employee', 'Department', 'Check In', 'Check Out', 'Work Hours', 'Extra Hours', 'Status'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map(({ employee: emp, attendance: att, liveStatus }) => (
                  <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center space-x-3">
                        {emp.avatar_url
                          ? <img src={emp.avatar_url} alt="" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                          : <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                              {emp.first_name?.[0]}{emp.last_name?.[0]}
                            </div>
                        }
                        <div>
                          <p className="font-semibold text-slate-800 whitespace-nowrap">{emp.first_name} {emp.last_name}</p>
                          <p className="text-xs text-slate-400">{emp.work_email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600 text-xs whitespace-nowrap">{emp.departmentName || '—'}</td>
                    <td className="px-5 py-3 font-mono text-slate-700 whitespace-nowrap">{formatTime(att?.check_in)}</td>
                    <td className="px-5 py-3 font-mono text-slate-700 whitespace-nowrap">{formatTime(att?.check_out)}</td>
                    <td className="px-5 py-3">
                      {att?.work_hours
                        ? <span className={`font-bold ${Number(att.work_hours) >= 8 ? 'text-emerald-600' : 'text-amber-600'}`}>{Number(att.work_hours).toFixed(2)}h</span>
                        : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-5 py-3">
                      {Number(att?.extra_hours) > 0
                        ? <span className="font-bold text-amber-600">+{Number(att.extra_hours).toFixed(2)}h</span>
                        : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-5 py-3"><StatusIndicator status={liveStatus} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
