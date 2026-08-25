import React, { useState, useEffect, useCallback } from 'react';
import { payrollApi } from '../../api/payrollApi';
import { employeeApi } from '../../api/employeeApi';
import PayslipModal from '../../components/payroll/PayslipModal';
import { DollarSign, Play, CheckCircle2, FileText, Filter, RefreshCw, Calendar } from 'lucide-react';

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function AdminPayroll() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [departments, setDepartments] = useState([]);
  const [payrollList, setPayrollList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genLoading, setGenLoading] = useState(false);
  const [selectedPayslipId, setSelectedPayslipId] = useState(null);
  const [toast, setToast] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    employeeApi.getDepartments().then(r => setDepartments(r.data.data || [])).catch(() => {});
  }, []);

  const fetchPayroll = useCallback(async () => {
    try {
      setLoading(true);
      const params = { month, year };
      if (statusFilter) params.status = statusFilter;
      if (deptFilter)   params.departmentId = deptFilter;
      const res = await payrollApi.list(params);
      setPayrollList(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [month, year, statusFilter, deptFilter, tick]);

  useEffect(() => { fetchPayroll(); }, [fetchPayroll]);

  const handleGenerate = async () => {
    try {
      setGenLoading(true);
      const res = await payrollApi.generate({ month, year });
      setToast({ type: 'success', msg: res.data.message });
      setTick(t => t + 1);
    } catch (e) {
      setToast({ type: 'error', msg: e.response?.data?.message || 'Payroll generation failed' });
    } finally { setGenLoading(false); }
  };

  const handleMarkPaid = async (id) => {
    try {
      await payrollApi.markAsPaid(id);
      setToast({ type: 'success', msg: 'Payroll marked as PAID' });
      setTick(t => t + 1);
    } catch (e) {
      setToast({ type: 'error', msg: e.response?.data?.message || 'Action failed' });
    }
  };

  const totalGross = payrollList.reduce((s, p) => s + Number(p.gross_salary), 0);
  const totalNet   = payrollList.reduce((s, p) => s + Number(p.net_salary), 0);
  const monthLabel = `${MONTH_NAMES[month - 1]} ${year}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Payroll Engine</h1>
          <p className="text-sm text-slate-500 mt-0.5">Generate monthly payroll and manage compensation records</p>
        </div>

        {/* Generate Payroll Button */}
        <button
          onClick={handleGenerate}
          disabled={genLoading}
          className="flex items-center space-x-2 px-5 py-2.5 bg-brand-600 text-white text-sm font-bold rounded-xl hover:bg-brand-700 transition-colors shadow-md shadow-brand-600/20 disabled:opacity-50"
        >
          {genLoading ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
          <span>Generate {monthLabel} Payroll</span>
        </button>
      </div>

      {/* Month/Year & Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <select value={month} onChange={e => setMonth(Number(e.target.value))}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer">
            {MONTH_NAMES.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
          </select>

          <select value={year} onChange={e => setYear(Number(e.target.value))}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer">
            {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>

          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer">
            <option value="">All Statuses</option>
            <option value="GENERATED">Generated</option>
            <option value="PAID">Paid</option>
          </select>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer">
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>

          <button onClick={fetchPayroll} className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 hover:text-brand-600 transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Monthly Total Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Total Payroll Records</p>
          <p className="text-3xl font-black text-slate-900">{payrollList.length}</p>
          <p className="text-xs text-slate-400 mt-1">for {monthLabel}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Total Gross Outflow</p>
          <p className="text-3xl font-black text-slate-900">{fmt(totalGross)}</p>
          <p className="text-xs text-slate-400 mt-1">before tax & PF deductions</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 border-l-4 border-l-brand-500">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Total Net Disbursal</p>
          <p className="text-3xl font-black text-brand-700">{fmt(totalNet)}</p>
          <p className="text-xs text-slate-400 mt-1">net bank payout</p>
        </div>
      </div>

      {/* Payroll Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-800">Payroll Disbursal Sheet — {monthLabel}</h3>
        </div>

        {loading ? (
          <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mx-auto" /></div>
        ) : !payrollList.length ? (
          <div className="p-12 text-center">
            <DollarSign className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-500">No payroll generated for {monthLabel} yet.</p>
            <button onClick={handleGenerate} disabled={genLoading}
              className="mt-4 px-5 py-2.5 bg-brand-600 text-white text-xs font-bold rounded-xl hover:bg-brand-700 transition-colors">
              Click to Generate {monthLabel} Payroll
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['Employee', 'Department', 'Working Days', 'Payable Days', 'Gross Salary', 'Deductions', 'Net Salary', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payrollList.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="font-bold text-slate-800 whitespace-nowrap">{p.employeeName}</p>
                      <p className="text-xs font-mono text-slate-400">{p.employeeCode}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-600 whitespace-nowrap">{p.departmentName || '—'}</td>
                    <td className="px-5 py-3 text-xs font-semibold text-slate-700 text-center">{p.total_working_days}</td>
                    <td className="px-5 py-3 text-xs font-bold text-emerald-700 text-center">{p.payable_days}</td>
                    <td className="px-5 py-3 font-semibold text-slate-800 whitespace-nowrap">{fmt(p.gross_salary)}</td>
                    <td className="px-5 py-3 font-semibold text-red-600 whitespace-nowrap">{fmt(p.pf_deduction + p.pt_deduction + p.tax_deduction)}</td>
                    <td className="px-5 py-3 font-black text-brand-700 text-base whitespace-nowrap">{fmt(p.net_salary)}</td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                        p.payment_status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <button onClick={() => setSelectedPayslipId(p.id)}
                          className="flex items-center space-x-1 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors">
                          <FileText className="w-3.5 h-3.5" /><span>Payslip</span>
                        </button>
                        {p.payment_status !== 'PAID' && (
                          <button onClick={() => handleMarkPaid(p.id)}
                            className="flex items-center space-x-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors">
                            <CheckCircle2 className="w-3.5 h-3.5" /><span>Mark Paid</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payslip Modal View */}
      {selectedPayslipId && (
        <PayslipModal payrollId={selectedPayslipId} onClose={() => setSelectedPayslipId(null)} />
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-semibold ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
