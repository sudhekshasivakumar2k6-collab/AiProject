import React, { useState, useEffect } from 'react';
import { X, Printer, Download, Building2, User, CheckCircle2, DollarSign } from 'lucide-react';
import { payrollApi } from '../../api/payrollApi';

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
}

export default function PayslipModal({ payrollId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    payrollApi.getPayslip(payrollId)
      .then(r => setData(r.data.data))
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, [payrollId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-brand-500 border-t-transparent mx-auto mb-4" />
          <p className="text-sm font-bold text-slate-700">Loading Payslip Document...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { company, employee, payroll, earnings, deductions } = data;
  const monthName = new Date(payroll.year, payroll.month - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden my-8 print:shadow-none print:m-0 print:w-full print:max-w-none">
        
        {/* Actions Bar (hidden on print) */}
        <div className="flex items-center justify-between p-4 bg-slate-900 text-white print:hidden">
          <span className="text-sm font-bold">Payslip — {monthName}</span>
          <div className="flex items-center space-x-3">
            <button onClick={handlePrint} className="flex items-center space-x-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-colors">
              <Printer className="w-4 h-4" /><span>Print / Save PDF</span>
            </button>
            <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Payslip Body */}
        <div className="p-8 space-y-6 print:p-6 text-slate-900 font-['Plus_Jakarta_Sans',sans-serif]">
          
          {/* Header & Logo */}
          <div className="flex items-start justify-between border-b-2 border-slate-900 pb-6">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-black text-sm">OI</div>
                <h1 className="text-xl font-black tracking-tight">{company.name}</h1>
              </div>
              <p className="text-xs text-slate-500 font-medium">{company.location}</p>
            </div>
            <div className="text-right">
              <h2 className="text-lg font-black uppercase tracking-wider text-slate-800">Payslip</h2>
              <p className="text-xs font-bold text-brand-700 mt-0.5">{monthName}</p>
              <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                payroll.payment_status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {payroll.payment_status}
              </span>
            </div>
          </div>

          {/* Employee & Attendance Grid */}
          <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
            <div className="space-y-1.5">
              <p><strong className="text-slate-500 uppercase tracking-wider">Employee Name:</strong> <span className="font-bold text-slate-900">{employee.name}</span></p>
              <p><strong className="text-slate-500 uppercase tracking-wider">Employee Code:</strong> <span className="font-mono font-bold">{employee.code}</span></p>
              <p><strong className="text-slate-500 uppercase tracking-wider">Department:</strong> {employee.department}</p>
              <p><strong className="text-slate-500 uppercase tracking-wider">Designation:</strong> {employee.designation}</p>
            </div>
            <div className="space-y-1.5 text-right">
              <p><strong className="text-slate-500 uppercase tracking-wider">Working Days:</strong> {payroll.total_working_days}</p>
              <p><strong className="text-slate-500 uppercase tracking-wider">Payable Days:</strong> <span className="font-bold text-emerald-700">{payroll.payable_days}</span></p>
              <p><strong className="text-slate-500 uppercase tracking-wider">Bank Account:</strong> <span className="font-mono">{employee.accountNumber}</span></p>
              <p><strong className="text-slate-500 uppercase tracking-wider">PAN:</strong> <span className="font-mono">{employee.pan}</span></p>
            </div>
          </div>

          {/* Earnings & Deductions Tables Side-by-Side */}
          <div className="grid grid-cols-2 gap-6">
            
            {/* Earnings Table */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-800 mb-2 pb-1 border-b-2 border-emerald-500">Earnings</h3>
              <table className="w-full text-xs">
                <tbody className="divide-y divide-slate-100">
                  {earnings.map((e, idx) => (
                    <tr key={idx}>
                      <td className="py-2 text-slate-700 font-medium">{e.component_name}</td>
                      <td className="py-2 text-right font-bold text-slate-900">{fmt(e.amount)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-slate-300">
                  <tr>
                    <td className="py-2 font-black text-slate-900">Total Earnings (Gross)</td>
                    <td className="py-2 text-right font-black text-emerald-700">{fmt(payroll.gross_salary)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Deductions Table */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-red-800 mb-2 pb-1 border-b-2 border-red-500">Deductions</h3>
              <table className="w-full text-xs">
                <tbody className="divide-y divide-slate-100">
                  {deductions.map((d, idx) => (
                    <tr key={idx}>
                      <td className="py-2 text-slate-700 font-medium">{d.component_name}</td>
                      <td className="py-2 text-right font-bold text-slate-900">{fmt(d.amount)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-slate-300">
                  <tr>
                    <td className="py-2 font-black text-slate-900">Total Deductions</td>
                    <td className="py-2 text-right font-black text-red-600">
                      {fmt(payroll.pf_deduction + payroll.pt_deduction + payroll.tax_deduction)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

          </div>

          {/* Net Salary Highlight Box */}
          <div className="bg-slate-900 text-white rounded-xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">Net Take-Home Salary</p>
              <p className="text-2xl font-black text-brand-400 mt-0.5">{fmt(payroll.net_salary)}</p>
            </div>
            <div className="text-right text-xs text-slate-400 font-medium">
              <p>Direct Bank Deposit</p>
              <p className="text-slate-300 font-mono mt-0.5">{employee.bankName}</p>
            </div>
          </div>

          {/* Footnote */}
          <div className="text-[10px] text-slate-400 text-center pt-4 border-t border-slate-100">
            This is a computer-generated document. No signature required.
          </div>

        </div>

      </div>
    </div>
  );
}
