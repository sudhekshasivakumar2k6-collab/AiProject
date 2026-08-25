import React, { useState, useEffect, useCallback } from 'react';
import { timeOffApi } from '../../api/timeOffApi';
import { Search, Filter, Check, X, Paperclip, AlertCircle, RefreshCw, Calendar } from 'lucide-react';

export default function AdminTimeOff() {
  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [rejectingReq, setRejectingReq] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [tick, setTick] = useState(0);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search)       params.search = search;
      const res = await timeOffApi.list(params);
      setRequests(res.data.data.requests || []);
      setTotal(res.data.data.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [statusFilter, search, tick]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleApprove = async (id) => {
    try {
      setActionLoading(true);
      await timeOffApi.approve(id);
      setToast({ type: 'success', msg: 'Leave request approved!' });
      setTick(t => t + 1);
    } catch (e) {
      setToast({ type: 'error', msg: e.response?.data?.message || 'Approval failed' });
    } finally { setActionLoading(false); }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return;
    try {
      setActionLoading(true);
      await timeOffApi.reject(rejectingReq.id, rejectionReason);
      setToast({ type: 'success', msg: 'Leave request rejected' });
      setRejectingReq(null);
      setRejectionReason('');
      setTick(t => t + 1);
    } catch (e) {
      setToast({ type: 'error', msg: e.response?.data?.message || 'Rejection failed' });
    } finally { setActionLoading(false); }
  };

  const pendingCount = requests.filter(r => r.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Time Off Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Review and manage employee leave allocations & requests</p>
        </div>
        {pendingCount > 0 && (
          <span className="px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold self-start">
            ⚡ {pendingCount} Pending Request{pendingCount > 1 ? 's' : ''} Require Attention
          </span>
        )}
      </div>

      {/* Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by employee name or reason..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm" />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none cursor-pointer shadow-sm">
            <option value="">All Statuses</option>
            <option value="PENDING">Pending Only</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <button onClick={fetchRequests} className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-brand-600 transition-colors shadow-sm">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-800">Leave Requests Queue</h3>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">{total} total</span>
        </div>

        {loading ? (
          <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mx-auto" /></div>
        ) : !requests.length ? (
          <div className="p-12 text-center">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-500">No time off requests found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['Employee', 'Type', 'Dates', 'Days', 'Reason', 'Attachment', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 flex-shrink-0">
                          {r.employeeName?.[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 whitespace-nowrap">{r.employeeName}</p>
                          <p className="text-xs text-slate-400">{r.employeeEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-semibold text-xs px-2.5 py-1 rounded-full text-white" style={{ backgroundColor: r.colorCode }}>
                        {r.leaveTypeName}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs font-medium text-slate-600 whitespace-nowrap">
                      {new Date(r.start_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} → {new Date(r.end_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-3 font-bold text-slate-800 whitespace-nowrap">{r.requested_days}d</td>
                    <td className="px-5 py-3 text-xs text-slate-500 max-w-xs truncate">{r.reason || '—'}</td>
                    <td className="px-5 py-3">
                      {r.attachment_url ? (
                        <a href={r.attachment_url} target="_blank" rel="noreferrer" className="flex items-center space-x-1 text-xs font-bold text-brand-600 hover:text-brand-800">
                          <Paperclip className="w-3.5 h-3.5" /><span>View</span>
                        </a>
                      ) : <span className="text-slate-400 text-xs">—</span>}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                        r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                        r.status === 'PENDING'  ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      {r.status === 'PENDING' ? (
                        <div className="flex items-center space-x-2">
                          <button onClick={() => handleApprove(r.id)} disabled={actionLoading}
                            className="flex items-center space-x-1 px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50">
                            <Check className="w-3.5 h-3.5" /><span>Approve</span>
                          </button>
                          <button onClick={() => setRejectingReq(r)} disabled={actionLoading}
                            className="flex items-center space-x-1 px-3 py-1 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors disabled:opacity-50">
                            <X className="w-3.5 h-3.5" /><span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 font-medium">By {r.actionByName || 'System'}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {rejectingReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-black text-slate-900 mb-1">Reject Leave Request</h3>
            <p className="text-xs text-slate-500 mb-4">
              Rejecting request for <strong>{rejectingReq.employeeName}</strong> ({rejectingReq.requested_days} days).
              A rejection reason is mandatory.
            </p>
            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Rejection Reason *</label>
                <textarea value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} required rows={3}
                  placeholder="e.g., High project workload during selected dates..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
              </div>
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button type="button" onClick={() => setRejectingReq(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200">
                  Cancel
                </button>
                <button type="submit" disabled={actionLoading || !rejectionReason.trim()}
                  className="px-5 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 disabled:opacity-50">
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-semibold ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
