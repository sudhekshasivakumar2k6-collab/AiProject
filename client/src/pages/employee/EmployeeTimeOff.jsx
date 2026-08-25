import React, { useState, useEffect, useCallback } from 'react';
import { timeOffApi } from '../../api/timeOffApi';
import LeaveBalanceCards from '../../components/timeoff/LeaveBalanceCards';
import AnnualLeaveCalendar from '../../components/timeoff/AnnualLeaveCalendar';
import TimeOffRequestModal from '../../components/timeoff/TimeOffRequestModal';
import { Plus, Calendar, Clock, AlertCircle, FileText, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';

export default function EmployeeTimeOff() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [balances, setBalances] = useState([]);
  const [calendarData, setCalendarData] = useState({ requests: [], holidays: [] });
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [tick, setTick] = useState(0);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [balRes, calRes, typeRes] = await Promise.all([
        timeOffApi.getBalances({ year }),
        timeOffApi.getCalendar({ year }),
        timeOffApi.getTypes()
      ]);
      setBalances(balRes.data.data.balances || []);
      setCalendarData(calRes.data.data || { requests: [], holidays: [] });
      setLeaveTypes(typeRes.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [year, tick]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCancelRequest = async (id) => {
    try {
      await timeOffApi.cancel(id);
      setTick(t => t + 1);
    } catch (e) { alert(e.response?.data?.message || 'Failed to cancel request'); }
  };

  return (
    <div className="space-y-6">
      {/* Header — Screenshot: NEW Button + Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">My Time Off</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage leave balances and submit time off requests</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 px-5 py-2.5 bg-brand-600 text-white text-sm font-bold rounded-xl hover:bg-brand-700 transition-colors shadow-md shadow-brand-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>NEW</span>
        </button>
      </div>

      {/* Leave Balances Cards */}
      <LeaveBalanceCards balances={balances} loading={loading} />

      {/* Multi-Month Annual Calendar */}
      <AnnualLeaveCalendar
        year={year}
        requests={calendarData.requests}
        holidays={calendarData.holidays}
        onYearChange={setYear}
      />

      {/* My Requests Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-800">My Time Off Requests</h3>
          <button onClick={loadData} className="text-slate-400 hover:text-brand-600 transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center"><div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mx-auto" /></div>
        ) : !calendarData.requests?.length ? (
          <div className="p-10 text-center">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-500">No leave requests found for {year}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Type</th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Dates</th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Days</th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Reason</th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {calendarData.requests.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 font-semibold text-slate-800">{r.leaveType}</td>
                    <td className="px-5 py-3 text-slate-600 font-medium">
                      {new Date(r.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} → {new Date(r.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-3 font-bold text-slate-800">{r.requestedDays}d</td>
                    <td className="px-5 py-3 text-slate-500 max-w-xs truncate">{r.reason || '—'}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                        r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                        r.status === 'PENDING'  ? 'bg-amber-100 text-amber-700' :
                        r.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        <span>{r.status}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.status === 'PENDING' && (
                        <button onClick={() => handleCancelRequest(r.id)} className="text-xs font-bold text-red-600 hover:text-red-800 transition-colors">
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Request Modal */}
      {showModal && (
        <TimeOffRequestModal
          balances={balances}
          leaveTypes={leaveTypes}
          onClose={() => setShowModal(false)}
          onSuccess={() => setTick(t => t + 1)}
        />
      )}
    </div>
  );
}
