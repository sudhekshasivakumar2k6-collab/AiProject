import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { attendanceApi } from '../../api/attendanceApi';
import CheckInOutWidget from '../../components/attendance/CheckInOutWidget';
import { Users, Calendar, Clock, TrendingUp, Building2 } from 'lucide-react';

function StatCard({ label, value, sub, color }) {
  return (
    <div className={`bg-white rounded-2xl border shadow-sm p-5 ${color}`}>
      <p className="text-3xl font-black text-slate-900">{value}</p>
      <p className="text-sm font-bold text-slate-700 mt-1">{label}</p>
      {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function EmployeeHome() {
  const { user } = useAuth();
  const [monthData, setMonthData] = useState(null);
  const [loadingMonth, setLoadingMonth] = useState(true);
  const [tick, setTick] = useState(0);

  const now = new Date();
  const monthName = now.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

  useEffect(() => {
    attendanceApi.getMyAttendance().then(r => setMonthData(r.data.data)).catch(() => {}).finally(() => setLoadingMonth(false));
  }, [tick]);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-black text-slate-900">
          Good {now.getHours() < 12 ? 'Morning' : now.getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Check-In/Out Widget (Primary) */}
        <div className="lg:col-span-1">
          <CheckInOutWidget onStatusChange={() => setTick(t => t + 1)} />
        </div>

        {/* This Month Summary */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-700 uppercase tracking-wider">
              This Month — {monthName}
            </h2>
          </div>

          {loadingMonth ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse h-24" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Days Present"      value={monthData?.presentCount ?? 0}        sub={`of ${monthData?.totalWorkingDays ?? 0} working days`} color="border-emerald-200 border" />
              <StatCard label="Leaves Taken"      value={monthData?.leaveCount ?? 0}           sub="approved leaves"       color="border-sky-200 border" />
              <StatCard label="Work Hours"        value={`${monthData?.totalWorkHours ?? 0}h`} sub="this month"            color="border-brand-200 border" />
              <StatCard label="Extra Hours"       value={`${monthData?.totalExtraHours ?? 0}h`}sub="overtime"             color="border-amber-200 border" />
            </div>
          )}

          {/* Quick Navigation Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            {[
              { label: 'My Attendance', desc: 'View full attendance history', icon: Clock, to: '/employee/attendance', color: 'from-brand-500 to-brand-700' },
              { label: 'Time Off',      desc: 'Leave balances & apply',        icon: Calendar, to: '/employee/time-off',  color: 'from-slate-600 to-slate-800' },
              { label: 'My Profile',    desc: 'Update personal details',        icon: Users, to: '/employee/profile',    color: 'from-slate-500 to-slate-700' },
            ].map(({ label, desc, icon: Icon, to, color }) => (
              <a key={to} href={to}
                className={`bg-gradient-to-br ${color} text-white rounded-2xl p-4 hover:opacity-90 transition-opacity shadow-md group`}>
                <Icon className="w-6 h-6 mb-2 opacity-80 group-hover:opacity-100 transition-opacity" />
                <p className="text-sm font-black">{label}</p>
                <p className="text-xs text-white/70 mt-0.5">{desc}</p>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Attendance (last 5 records) */}
      {monthData?.records?.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-800">Recent Attendance</h3>
            <a href="/employee/attendance" className="text-xs font-bold text-brand-600 hover:text-brand-800 transition-colors">View All →</a>
          </div>
          <div className="divide-y divide-slate-100">
            {monthData.records.slice(0, 5).map(r => (
              <div key={r.id} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                    {new Date(r.date).getDate()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {new Date(r.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </p>
                    <p className="text-xs text-slate-500">
                      In: {r.check_in ? new Date(r.check_in).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : '—'}
                      {r.check_out ? ` · Out: ${new Date(r.check_out).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ' · Still in office'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-800">{Number(r.work_hours || 0).toFixed(1)}h</p>
                  {Number(r.extra_hours) > 0 && <p className="text-xs font-semibold text-amber-600">+{Number(r.extra_hours).toFixed(1)}h extra</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
