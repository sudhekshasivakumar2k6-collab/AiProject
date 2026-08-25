import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, Building2, Briefcase, MapPin, Calendar, AlertCircle, Copy, Check, Info } from 'lucide-react';
import { employeeApi } from '../../api/employeeApi';

export default function CreateEmployeeModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    firstName: '', lastName: '', workEmail: '', workMobile: '',
    departmentId: '', designationId: '', managerId: '',
    workLocation: 'Bangalore, India', dateOfJoining: new Date().toISOString().split('T')[0],
    companyName: 'Odoo India'
  });
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [deptRes, mgrRes] = await Promise.all([
          employeeApi.getDepartments(),
          employeeApi.getManagers()
        ]);
        setDepartments(deptRes.data.data || []);
        setManagers(mgrRes.data.data || []);
      } catch (e) { /* ignore */ }
    })();
  }, []);

  useEffect(() => {
    if (form.departmentId) {
      employeeApi.getDesignations(form.departmentId).then(r => {
        setDesignations(r.data.data || []);
        setForm(f => ({ ...f, designationId: '' }));
      }).catch(() => setDesignations([]));
    } else {
      setDesignations([]);
      setForm(f => ({ ...f, designationId: '' }));
    }
  }, [form.departmentId]);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.workEmail) {
      setError('First name, last name, and work email are required.');
      return;
    }
    try {
      setError('');
      setLoading(true);
      const res = await employeeApi.create(form);
      setResult(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create employee. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  if (result) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900 mb-1">Employee Created!</h2>
          <p className="text-sm text-slate-500 mb-6">
            Share these credentials securely. The temporary password is shown <strong>only once</strong>.
          </p>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 text-left space-y-3 mb-6">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Employee Name</p>
              <p className="font-bold text-slate-900">{result.employee?.first_name} {result.employee?.last_name}</p>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Login ID (Auto-Generated)</p>
              <div className="flex items-center justify-between bg-white rounded-lg border border-slate-200 px-3 py-2">
                <code className="font-mono font-bold text-brand-700 text-sm">{result.loginId}</code>
                <button onClick={() => copyToClipboard(result.loginId, 'loginId')} className="text-slate-400 hover:text-brand-600 transition-colors">
                  {copied === 'loginId' ? <Check className="w-4 h-4 text-brand-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Temporary Password</p>
              <div className="flex items-center justify-between bg-amber-50 rounded-lg border border-amber-200 px-3 py-2">
                <code className="font-mono font-bold text-amber-800 text-sm">{result.temporaryPassword}</code>
                <button onClick={() => copyToClipboard(result.temporaryPassword, 'pass')} className="text-amber-400 hover:text-amber-700 transition-colors">
                  {copied === 'pass' ? <Check className="w-4 h-4 text-amber-700" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-start space-x-2 text-left bg-blue-50 border border-blue-200 rounded-xl p-3 mb-5">
            <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700 font-medium">
              The employee will be required to change this temporary password on first login. Store this information securely.
            </p>
          </div>

          <div className="flex space-x-3">
            <button onClick={() => { onSuccess(); onClose(); }}
              className="flex-1 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors">
              Done
            </button>
            <button onClick={() => { setResult(null); setForm({ firstName: '', lastName: '', workEmail: '', workMobile: '', departmentId: '', designationId: '', managerId: '', workLocation: 'Bangalore, India', dateOfJoining: new Date().toISOString().split('T')[0], companyName: 'Odoo India' }); }}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold hover:bg-slate-200 transition-colors">
              Add Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 flex-shrink-0">
          <div>
            <h2 className="text-lg font-black text-slate-900">Create New Employee</h2>
            <p className="text-xs text-slate-500 mt-0.5">Login ID will be auto-generated by the system</p>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6 space-y-5">
          
          {error && (
            <div className="flex items-center space-x-2.5 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Name */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">First Name *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input name="firstName" value={form.firstName} onChange={handleChange} required
                  placeholder="John"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Last Name *</label>
              <input name="lastName" value={form.lastName} onChange={handleChange} required
                placeholder="Doe"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent" />
            </div>
          </div>

          {/* Email & Mobile */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Work Email *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input name="workEmail" type="email" value={form.workEmail} onChange={handleChange} required
                  placeholder="john@odooindia.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Work Mobile</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input name="workMobile" value={form.workMobile} onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent" />
              </div>
            </div>
          </div>

          {/* Department & Designation */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Department</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <select name="departmentId" value={form.departmentId} onChange={handleChange}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none cursor-pointer">
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Designation / Job Title</label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <select name="designationId" value={form.designationId} onChange={handleChange}
                  disabled={!form.departmentId || designations.length === 0}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none cursor-pointer disabled:opacity-50">
                  <option value="">Select Designation</option>
                  {designations.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Manager & Location */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Reporting Manager</label>
              <select name="managerId" value={form.managerId} onChange={handleChange}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none cursor-pointer">
                <option value="">No Manager</option>
                {managers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Work Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input name="workLocation" value={form.workLocation} onChange={handleChange}
                  placeholder="Bangalore, India"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent" />
              </div>
            </div>
          </div>

          {/* Date of Joining */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Date of Joining *</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input name="dateOfJoining" type="date" value={form.dateOfJoining} onChange={handleChange}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent" />
            </div>
          </div>

          {/* Login ID preview */}
          <div className="bg-brand-50 border border-brand-200 rounded-xl p-3.5">
            <div className="flex items-center space-x-2">
              <Info className="w-4 h-4 text-brand-600 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-brand-800">Auto-Generated Login ID Preview</p>
                <p className="text-xs text-brand-700 mt-0.5 font-mono font-semibold">
                  OI
                  <span className="text-brand-900">{((form.firstName || '').toUpperCase().slice(0, 2) || 'XX')}</span>
                  <span className="text-brand-900">{((form.lastName || '').toUpperCase().slice(0, 2) || 'XX')}</span>
                  {new Date(form.dateOfJoining).getFullYear()}XXXX
                </p>
                <p className="text-[10px] text-brand-600 mt-1">Sequential number assigned on creation</p>
              </div>
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-slate-200 flex-shrink-0">
          <button type="button" onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold hover:bg-slate-200 transition-colors">
            Discard
          </button>
          <button type="submit" disabled={loading}
            onClick={handleSubmit}
            className="px-6 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center space-x-2">
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></div><span>Creating...</span></>
            ) : (
              <span>Create Employee</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
