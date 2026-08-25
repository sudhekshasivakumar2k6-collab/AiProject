import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { employeeApi } from '../../api/employeeApi';
import axiosClient from '../../api/axiosClient';
import {
  User, Mail, Phone, MapPin, Lock, Check, AlertCircle,
  Camera, Save, KeyRound, Eye, EyeOff, ShieldCheck
} from 'lucide-react';

function InputField({ label, name, value, onChange, type = 'text', placeholder, disabled = false, required = false }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        type={type} name={name} value={value || ''} onChange={onChange}
        placeholder={placeholder} disabled={disabled} required={required}
        className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium border focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all ${
          disabled
            ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
            : 'bg-white border-slate-200 text-slate-900 hover:border-slate-300'
        }`}
      />
    </div>
  );
}

function Toast({ message, type = 'success', onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-semibold transition-all ${
      type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
    }`}>
      {type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
      <span>{message}</span>
    </div>
  );
}

// ─── Security Tab ─────────────────────────────────────────────────────────────
function SecurityTab() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      setToast({ message: 'New passwords do not match', type: 'error' }); return;
    }
    if (form.newPassword.length < 8) {
      setToast({ message: 'Password must be at least 8 characters', type: 'error' }); return;
    }
    try {
      setLoading(true);
      await axiosClient.post('/auth/change-password', form);
      setToast({ message: 'Password changed successfully!', type: 'success' });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to change password', type: 'error' });
    } finally { setLoading(false); }
  };

  const PwInput = ({ label, field }) => (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">{label}</label>
      <div className="relative">
        <input
          type={showPw[field] ? 'text' : 'password'}
          value={form[field === 'current' ? 'currentPassword' : field === 'new' ? 'newPassword' : 'confirmPassword']}
          onChange={e => setForm(f => ({ ...f, [field === 'current' ? 'currentPassword' : field === 'new' ? 'newPassword' : 'confirmPassword']: e.target.value }))}
          placeholder="••••••••••••"
          className="w-full pl-3.5 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button type="button" onClick={() => setShowPw(s => ({ ...s, [field]: !s[field] }))}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
          {showPw[field] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-md">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
          <KeyRound className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h3 className="text-sm font-black text-slate-800">Change Password</h3>
          <p className="text-xs text-slate-500">Use a strong password with letters, numbers & symbols</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <PwInput label="Current Password" field="current" />
        <PwInput label="New Password (min. 8 characters)" field="new" />
        <PwInput label="Confirm New Password" field="confirm" />
        <div className="pt-2">
          <button type="submit" disabled={loading}
            className="flex items-center space-x-2 px-5 py-2.5 bg-brand-600 text-white text-sm font-bold rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50">
            {loading ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            <span>{loading ? 'Updating...' : 'Update Password'}</span>
          </button>
        </div>
      </form>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

// ─── My Profile Main Page ─────────────────────────────────────────────────────
const TABS = [
  { id: 'profile', label: 'My Profile' },
  { id: 'private', label: 'Private Info' },
  { id: 'security', label: 'Security' },
];

export default function MyProfile() {
  const { user, updateUser } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [privateInfo, setPrivateInfo] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({});
  const [privateForm, setPrivateForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await employeeApi.getMyProfile();
        const emp = res.data.data;
        setEmployee(emp);
        setProfileForm({
          work_mobile: emp.work_mobile || '',
          personal_email: emp.personal_email || '',
          residential_address: emp.residential_address || '',
        });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  useEffect(() => {
    if (activeTab === 'private' && !privateInfo && user?.employeeId) {
      employeeApi.getPrivateInfo(user.employeeId)
        .then(r => {
          setPrivateInfo(r.data.data);
          setPrivateForm({
            date_of_birth: r.data.data.date_of_birth || '',
            gender: r.data.data.gender || '',
            marital_status: r.data.data.marital_status || '',
            nationality: r.data.data.nationality || '',
            residential_address: r.data.data.residential_address || '',
            personal_email: r.data.data.personal_email || '',
          });
        })
        .catch(() => {});
    }
  }, [activeTab, user?.employeeId, privateInfo]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await employeeApi.updateMyProfile(profileForm);
      setEmployee(res.data.data);
      updateUser({ avatarUrl: res.data.data.avatar_url });
      setToast({ message: 'Profile updated successfully!', type: 'success' });
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to save profile', type: 'error' });
    } finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-brand-500 border-t-transparent" />
    </div>
  );

  const initials = `${employee?.first_name?.[0] || ''}${employee?.last_name?.[0] || ''}`.toUpperCase();

  return (
    <div>
      <h1 className="text-2xl font-black text-slate-900 mb-6">My Profile</h1>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        {/* Profile Header — Editable Avatar */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 px-6 py-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative group">
              {employee?.avatar_url
                ? <img src={employee.avatar_url} alt="Avatar" className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white/20" />
                : <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-3xl font-black ring-4 ring-white/20">{initials}</div>
              }
              <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                <Camera className="w-6 h-6 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">{employee?.first_name} {employee?.last_name}</h2>
              <div className="flex flex-wrap gap-2 mt-2">
                <code className="text-xs font-mono bg-white/10 text-white/80 px-2.5 py-1 rounded-lg">{employee?.loginId}</code>
                {employee?.designationTitle && (
                  <span className="text-xs bg-brand-500/20 text-brand-300 px-2.5 py-1 rounded-lg font-semibold">{employee.designationTitle}</span>
                )}
                {employee?.departmentName && (
                  <span className="text-xs bg-white/10 text-white/60 px-2.5 py-1 rounded-lg">{employee.departmentName}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 px-6">
          <nav className="flex space-x-1 -mb-px">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`px-4 py-3.5 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === t.id
                    ? 'border-brand-600 text-brand-700'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}>
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6 sm:p-8">

          {/* ── My Profile Tab (Editable) ────────────────────────────────── */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSave}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">

                {/* Read-only employment fields */}
                <div className="md:col-span-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 pb-2 border-b border-slate-100">
                    Work Information <span className="text-[10px] font-normal text-slate-400 normal-case tracking-normal">(Managed by HR/Admin — read only)</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <InputField label="First Name" name="first_name" value={employee?.first_name} disabled />
                    <InputField label="Last Name" name="last_name" value={employee?.last_name} disabled />
                    <InputField label="Work Email" name="work_email" value={employee?.work_email} disabled />
                    <InputField label="Department" name="dept" value={employee?.departmentName} disabled />
                    <InputField label="Designation" name="desig" value={employee?.designationTitle} disabled />
                    <InputField label="Work Location" name="location" value={employee?.work_location} disabled />
                    <InputField label="Reporting Manager" name="mgr" value={employee?.managerName || '—'} disabled />
                    <InputField label="Date of Joining" name="doj" value={employee?.date_of_joining} disabled />
                    <InputField label="Company" name="company" value={employee?.company_name} disabled />
                  </div>
                </div>

                {/* Self-Service editable fields */}
                <div className="md:col-span-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 pb-2 border-b border-slate-100">
                    Personal Contact <span className="text-[10px] font-normal text-slate-400 normal-case tracking-normal">(You can update these)</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Work Mobile</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input name="work_mobile" type="tel"
                          value={profileForm.work_mobile || ''} onChange={e => setProfileForm(f => ({ ...f, work_mobile: e.target.value }))}
                          placeholder="+91 98765 43210"
                          className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 hover:border-slate-300 transition-all" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Personal Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input name="personal_email" type="email"
                          value={profileForm.personal_email || ''} onChange={e => setProfileForm(f => ({ ...f, personal_email: e.target.value }))}
                          placeholder="personal@gmail.com"
                          className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 hover:border-slate-300 transition-all" />
                      </div>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Residential Address</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                        <textarea name="residential_address"
                          value={profileForm.residential_address || ''} onChange={e => setProfileForm(f => ({ ...f, residential_address: e.target.value }))}
                          placeholder="Your home address..."
                          rows={2}
                          className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 hover:border-slate-300 transition-all resize-none" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-6 pt-5 border-t border-slate-100">
                <button type="submit" disabled={saving}
                  className="flex items-center space-x-2 px-6 py-2.5 bg-brand-600 text-white text-sm font-bold rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50 shadow-md shadow-brand-600/20">
                  {saving ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ── Private Info Tab ─────────────────────────────────────────── */}
          {activeTab === 'private' && (
            <div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 mb-6 flex items-start space-x-2.5">
                <Lock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-amber-800">
                  This information is private and visible only to you, HR officers, and system administrators.
                </p>
              </div>
              {privateInfo ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 pb-2 border-b border-slate-100">Personal Details</h4>
                    <div className="space-y-3">
                      <InputField label="Date of Birth" name="date_of_birth" type="date" value={privateInfo.date_of_birth} disabled />
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Gender</label>
                        <input value={privateInfo.gender || '—'} disabled className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 cursor-not-allowed" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Marital Status</label>
                        <input value={privateInfo.marital_status || '—'} disabled className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 cursor-not-allowed" />
                      </div>
                      <InputField label="Nationality" value={privateInfo.nationality} disabled />
                      <InputField label="Personal Email" value={privateInfo.personal_email || '—'} disabled />
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Residential Address</label>
                        <textarea value={privateInfo.residential_address || '—'} disabled rows={2}
                          className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 cursor-not-allowed resize-none" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 pb-2 border-b border-slate-100">Bank & Statutory Details</h4>
                    <div className="space-y-3">
                      <InputField label="Bank Name" value={privateInfo.bank_name || '—'} disabled />
                      <InputField label="Account Number" value={privateInfo.bank_account_number || '—'} disabled mono />
                      <InputField label="IFSC Code" value={privateInfo.bank_ifsc_code || '—'} disabled mono />
                      <InputField label="PAN Number" value={privateInfo.pan_number || '—'} disabled mono />
                      <InputField label="UAN Number" value={privateInfo.uan_number || '—'} disabled mono />
                      <InputField label="Employee Code" value={privateInfo.employee_code || '—'} disabled mono />
                      <InputField label="Date of Joining" value={privateInfo.date_of_joining} disabled />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent" />
                </div>
              )}
            </div>
          )}

          {/* ── Security Tab ─────────────────────────────────────────────── */}
          {activeTab === 'security' && <SecurityTab />}
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
