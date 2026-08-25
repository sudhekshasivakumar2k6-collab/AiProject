import React, { useState, useEffect, useCallback } from 'react';
import { salaryApi } from '../../api/salaryApi';
import { DollarSign, Plus, Trash2, Save, AlertCircle, Info, TrendingUp, RefreshCw } from 'lucide-react';

const DEFAULT_COMPONENTS = [
  { name: 'Basic Salary',           calculationType: 'PERCENTAGE', percentageValue: 50, percentageBase: 'MONTHLY_WAGE', fixedAmount: null, isTaxable: true },
  { name: 'House Rent Allowance',   calculationType: 'PERCENTAGE', percentageValue: 50, percentageBase: 'BASIC_SALARY', fixedAmount: null, isTaxable: true },
  { name: 'Standard Allowance',     calculationType: 'FIXED',      percentageValue: null, percentageBase: null, fixedAmount: 3500,  isTaxable: true },
  { name: 'Performance Bonus',      calculationType: 'FIXED',      percentageValue: null, percentageBase: null, fixedAmount: 4000,  isTaxable: true },
  { name: 'Leave Travel Allowance', calculationType: 'FIXED',      percentageValue: null, percentageBase: null, fixedAmount: 2500,  isTaxable: true },
  { name: 'Fixed Allowance',        calculationType: 'FIXED',      percentageValue: null, percentageBase: null, fixedAmount: 2500,  isTaxable: true },
];

function calcAmount(comp, monthlyWage, basicAmount) {
  if (comp.calculationType === 'FIXED') return Number(comp.fixedAmount) || 0;
  if (comp.calculationType === 'PERCENTAGE') {
    const base = comp.percentageBase === 'BASIC_SALARY' ? basicAmount : monthlyWage;
    return (Number(comp.percentageValue) / 100) * base;
  }
  return 0;
}

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
}

export default function SalaryInfoTab({ employeeId }) {
  const [monthlyWage, setMonthlyWage] = useState('');
  const [pfRate, setPfRate] = useState(12);
  const [professionalTax, setProfessionalTax] = useState(200);
  const [tdsPercentage, setTdsPercentage] = useState(0);
  const [components, setComponents] = useState(DEFAULT_COMPONENTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await salaryApi.get(employeeId);
      const { structure, components: comps } = res.data.data;
      if (structure) {
        setMonthlyWage(structure.monthly_wage);
        setPfRate(structure.pf_rate);
        setProfessionalTax(structure.professional_tax);
        setTdsPercentage(structure.tds_percentage);
      }
      if (comps && comps.length > 0) {
        setComponents(comps.map(c => ({
          name: c.name,
          calculationType: c.calculation_type,
          percentageValue: c.percentage_value,
          percentageBase: c.percentage_base,
          fixedAmount: c.fixed_amount,
          isTaxable: c.is_taxable,
        })));
      }
    } catch (e) {
      // No salary config yet — use defaults
    } finally { setLoading(false); }
  }, [employeeId]);

  useEffect(() => { load(); }, [load]);

  const wage = Number(monthlyWage) || 0;

  // Calculate live amounts
  let basicAmount = 0;
  const calculatedComponents = components.map(comp => {
    if (comp.name === 'Basic Salary' || comp.percentageBase === 'MONTHLY_WAGE') {
      basicAmount = calcAmount(comp, wage, 0);
      return { ...comp, amount: basicAmount };
    }
    const amount = calcAmount(comp, wage, basicAmount);
    return { ...comp, amount };
  });

  const totalEarnings = calculatedComponents.reduce((s, c) => s + (c.amount || 0), 0);
  const pfEmployee   = (wage * pfRate) / 100;
  const pfEmployer   = (wage * pfRate) / 100;
  const tdsAmount    = (totalEarnings * tdsPercentage) / 100;
  const totalDeductions = pfEmployee + Number(professionalTax) + tdsAmount;
  const netSalary    = wage - totalDeductions;

  const handleCompChange = (idx, field, value) => {
    setComponents(prev => prev.map((c, i) => i === idx ? { ...c, [field]: value } : c));
  };

  const addComponent = () => {
    setComponents(prev => [...prev, { name: '', calculationType: 'FIXED', percentageValue: null, percentageBase: null, fixedAmount: 0, isTaxable: true }]);
  };

  const removeComponent = (idx) => {
    setComponents(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (!wage || wage <= 0) { setToast({ type: 'error', msg: 'Please enter a valid monthly wage' }); return; }
    try {
      setSaving(true);
      await salaryApi.save(employeeId, {
        monthlyWage: wage, pfRate, professionalTax, tdsPercentage,
        components: calculatedComponents.map(c => ({
          name: c.name, calculationType: c.calculationType,
          percentageValue: c.percentageValue, percentageBase: c.percentageBase,
          fixedAmount: c.fixedAmount, isTaxable: c.isTaxable
        }))
      });
      setToast({ type: 'success', msg: 'Salary configuration saved successfully!' });
    } catch (err) {
      setToast({ type: 'error', msg: err.response?.data?.message || 'Failed to save salary' });
    } finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent" /></div>;

  return (
    <div className="space-y-6">
      {/* Admin-only badge */}
      <div className="flex items-center space-x-2 bg-purple-50 border border-purple-200 rounded-xl px-4 py-3">
        <DollarSign className="w-4 h-4 text-purple-600 flex-shrink-0" />
        <p className="text-xs font-bold text-purple-800">Salary Information — Super Admin Access Only. This data is never visible to the employee.</p>
      </div>

      {/* Wage Configuration Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Wage Type</label>
          <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700">Fixed Wage</div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Monthly Wage (₹) *</label>
          <input type="number" value={monthlyWage} onChange={e => setMonthlyWage(e.target.value)} placeholder="50000"
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Yearly Wage (₹)</label>
          <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700">{fmt(wage * 12)}</div>
        </div>
      </div>

      {/* Salary Components Table */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-black text-slate-800">Salary Components</h4>
          <button onClick={addComponent} className="flex items-center space-x-1 text-xs font-bold text-brand-600 hover:text-brand-800 transition-colors">
            <Plus className="w-3.5 h-3.5" /><span>Add Component</span>
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider">Component</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider">Type</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider">Value</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider">Amount</th>
                <th className="px-3 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {calculatedComponents.map((comp, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <input value={comp.name} onChange={e => handleCompChange(idx, 'name', e.target.value)}
                      className="w-full bg-transparent font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border focus:border-brand-300 focus:rounded-lg focus:px-2 focus:py-0.5 transition-all" />
                  </td>
                  <td className="px-4 py-3">
                    <select value={comp.calculationType} onChange={e => handleCompChange(idx, 'calculationType', e.target.value)}
                      className="text-xs font-semibold bg-slate-100 border-0 rounded-lg px-2 py-1 text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-400 cursor-pointer">
                      <option value="FIXED">Fixed ₹</option>
                      <option value="PERCENTAGE">% of Wage</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    {comp.calculationType === 'FIXED' ? (
                      <div className="flex items-center space-x-1">
                        <span className="text-slate-400 text-xs">₹</span>
                        <input type="number" value={comp.fixedAmount || ''} onChange={e => handleCompChange(idx, 'fixedAmount', e.target.value)}
                          className="w-24 bg-transparent font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border focus:border-brand-300 focus:rounded-lg focus:px-2 focus:py-0.5 transition-all" />
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <input type="number" value={comp.percentageValue || ''} onChange={e => handleCompChange(idx, 'percentageValue', e.target.value)}
                          className="w-16 bg-transparent font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border focus:border-brand-300 focus:rounded-lg focus:px-2 focus:py-0.5 transition-all" />
                        <span className="text-slate-400 text-xs">% of</span>
                        <select value={comp.percentageBase || 'MONTHLY_WAGE'} onChange={e => handleCompChange(idx, 'percentageBase', e.target.value)}
                          className="text-xs font-semibold bg-slate-100 border-0 rounded-lg px-2 py-1 text-slate-700 focus:outline-none cursor-pointer">
                          <option value="MONTHLY_WAGE">Monthly Wage</option>
                          <option value="BASIC_SALARY">Basic Salary</option>
                        </select>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-800">{fmt(comp.amount)}</td>
                  <td className="px-3 py-3">
                    <button onClick={() => removeComponent(idx)} className="text-slate-300 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-brand-50 border-t-2 border-brand-200">
              <tr>
                <td colSpan="3" className="px-4 py-3 text-sm font-black text-brand-800">Total Gross Earnings</td>
                <td className="px-4 py-3 text-right font-black text-brand-800 text-base">{fmt(totalEarnings)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Deductions Configuration */}
      <div>
        <h4 className="text-sm font-black text-slate-800 mb-3">Deductions & Contributions</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">PF Rate (%)</label>
            <input type="number" value={pfRate} onChange={e => setPfRate(e.target.value)} min="0" max="100"
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500" />
            <div className="mt-2 space-y-1">
              <p className="text-xs text-slate-500">Employee PF: <span className="font-bold text-slate-700">{fmt(pfEmployee)}/mo</span></p>
              <p className="text-xs text-slate-500">Employer PF: <span className="font-bold text-slate-700">{fmt(pfEmployer)}/mo</span></p>
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Professional Tax (₹/mo)</label>
            <input type="number" value={professionalTax} onChange={e => setProfessionalTax(e.target.value)} min="0"
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500" />
            <p className="text-xs text-slate-500 mt-2">Yearly: <span className="font-bold text-slate-700">{fmt(Number(professionalTax) * 12)}</span></p>
          </div>
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">TDS / Income Tax (%)</label>
            <input type="number" value={tdsPercentage} onChange={e => setTdsPercentage(e.target.value)} min="0" max="100"
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500" />
            <p className="text-xs text-slate-500 mt-2">Monthly TDS: <span className="font-bold text-slate-700">{fmt(tdsAmount)}</span></p>
          </div>
        </div>
      </div>

      {/* Net Salary Summary Card */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-black">Monthly Salary Summary</h4>
          <TrendingUp className="w-5 h-5 text-brand-400" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-white/60 font-semibold mb-1">Gross Salary</p>
            <p className="text-lg font-black text-white">{fmt(totalEarnings)}</p>
          </div>
          <div>
            <p className="text-xs text-white/60 font-semibold mb-1">Total Deductions</p>
            <p className="text-lg font-black text-red-400">{fmt(totalDeductions)}</p>
          </div>
          <div>
            <p className="text-xs text-white/60 font-semibold mb-1">Net Take-Home</p>
            <p className="text-xl font-black text-brand-400">{fmt(netSalary)}</p>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-200">
        <button onClick={load} className="flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors">
          <RefreshCw className="w-3.5 h-3.5" /><span>Reset to Saved</span>
        </button>
        <button onClick={handleSave} disabled={saving}
          className="flex items-center space-x-2 px-6 py-2.5 bg-brand-600 text-white text-sm font-bold rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50 shadow-md shadow-brand-600/20">
          {saving ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Salary Configuration'}</span>
        </button>
      </div>

      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-semibold ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.type === 'success' ? <Save className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
