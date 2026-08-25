import React, { useState, useEffect, useCallback } from 'react';
import { attendanceApi } from '../../api/attendanceApi';
import StatusIndicator from '../common/StatusIndicator';
import { LogIn, LogOut, Clock, Plane, AlertCircle } from 'lucide-react';

function formatTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function elapsedSince(isoString) {
  if (!isoString) return '';
  const diff = Date.now() - new Date(isoString).getTime();
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
}

export default function CheckInOutWidget({ onStatusChange }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [elapsed, setElapsed] = useState('');

  const fetchStatus = useCallback(async () => {
    try {
      const res = await attendanceApi.getTodayStatus();
      setStatus(res.data.data);
    } catch (e) { console.error('Status fetch failed:', e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchStatus(); }, [fetchStatus]);

  // Live elapsed time ticker
  useEffect(() => {
    if (!status?.record?.check_in || status?.hasCheckedOut) return;
    const tick = () => setElapsed(elapsedSince(status.record.check_in));
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, [status]);

  const handleCheckIn = async () => {
    try {
      setError(''); setActionLoading(true);
      await attendanceApi.checkIn();
      await fetchStatus();
      onStatusChange?.();
    } catch (e) {
      setError(e.response?.data?.message || 'Check-in failed. Please try again.');
    } finally { setActionLoading(false); }
  };

  const handleCheckOut = async () => {
    try {
      setError(''); setActionLoading(true);
      await attendanceApi.checkOut();
      await fetchStatus();
      onStatusChange?.();
    } catch (e) {
      setError(e.response?.data?.message || 'Check-out failed. Please try again.');
    } finally { setActionLoading(false); }
  };

  if (loading) return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 animate-pulse">
      <div className="h-6 bg-slate-200 rounded w-1/3 mb-4" />
      <div className="h-12 bg-slate-100 rounded-xl" />
    </div>
  );

  const { hasCheckedIn, hasCheckedOut, isOnLeave, liveStatus, record } = status || {};

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Color-coded top stripe */}
      <div className={`h-1.5 w-full ${
        liveStatus === 'PRESENT'     ? 'bg-emerald-400' :
        liveStatus === 'ON_LEAVE'    ? 'bg-sky-400' :
        liveStatus === 'CHECKED_OUT' ? 'bg-slate-300' :
        'bg-amber-400'
      }`} />

      <div className="p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Today's Attendance</h3>
          <StatusIndicator status={liveStatus} size="md" />
        </div>

        {error && (
          <div className="flex items-center space-x-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5 mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ON LEAVE state */}
        {isOnLeave && (
          <div className="text-center py-4">
            <Plane className="w-10 h-10 text-sky-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-sky-700">You are on approved leave today</p>
            <p className="text-xs text-slate-500 mt-1">Enjoy your time off!</p>
          </div>
        )}

        {/* CHECKED OUT state */}
        {!isOnLeave && hasCheckedOut && (
          <div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-slate-50 rounded-xl p-3 text-center">
                <p className="text-xs font-semibold text-slate-500 mb-1">Check-In</p>
                <p className="text-lg font-black text-slate-800">{formatTime(record?.check_in)}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-center">
                <p className="text-xs font-semibold text-slate-500 mb-1">Check-Out</p>
                <p className="text-lg font-black text-slate-800">{formatTime(record?.check_out)}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-brand-50 border border-brand-100 rounded-xl p-3 text-center">
                <p className="text-xs font-semibold text-brand-600 mb-1">Work Hours</p>
                <p className="text-xl font-black text-brand-700">{Number(record?.work_hours || 0).toFixed(1)}h</p>
              </div>
              <div className={`rounded-xl p-3 text-center border ${Number(record?.extra_hours) > 0 ? 'bg-amber-50 border-amber-100' : 'bg-slate-50 border-slate-100'}`}>
                <p className={`text-xs font-semibold mb-1 ${Number(record?.extra_hours) > 0 ? 'text-amber-600' : 'text-slate-500'}`}>Extra Hours</p>
                <p className={`text-xl font-black ${Number(record?.extra_hours) > 0 ? 'text-amber-700' : 'text-slate-700'}`}>{Number(record?.extra_hours || 0).toFixed(1)}h</p>
              </div>
            </div>
            <p className="text-xs text-center text-slate-400 mt-3 font-medium">Day completed. See you tomorrow! 👋</p>
          </div>
        )}

        {/* PRESENT state — live timer */}
        {!isOnLeave && hasCheckedIn && !hasCheckedOut && (
          <div>
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-4">
              <div>
                <p className="text-xs font-semibold text-emerald-600 mb-0.5">Checked in since</p>
                <p className="text-xl font-black text-emerald-800">{formatTime(record?.check_in)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-emerald-600 mb-0.5">Time elapsed</p>
                <p className="text-base font-black text-emerald-700 font-mono">{elapsed}</p>
              </div>
            </div>
            <button onClick={handleCheckOut} disabled={actionLoading}
              className="w-full flex items-center justify-center space-x-2.5 py-3.5 rounded-xl bg-slate-800 text-white text-sm font-bold hover:bg-slate-700 transition-all shadow-md shadow-slate-800/20 disabled:opacity-50">
              {actionLoading
                ? <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                : <><LogOut className="w-5 h-5" /><span>Check Out →</span></>
              }
            </button>
          </div>
        )}

        {/* ABSENT state — ready to check in */}
        {!isOnLeave && !hasCheckedIn && (
          <div>
            <p className="text-xs text-slate-500 text-center mb-4">You haven't checked in yet today.</p>
            <button onClick={handleCheckIn} disabled={actionLoading}
              className="w-full flex items-center justify-center space-x-2.5 py-3.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-all shadow-md shadow-brand-600/20 disabled:opacity-50">
              {actionLoading
                ? <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                : <><LogIn className="w-5 h-5" /><span>Check In →</span></>
              }
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
