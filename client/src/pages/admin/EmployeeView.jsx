import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { employeeApi } from '../../api/employeeApi';
import { documentApi } from '../../api/documentApi';
import StatusIndicator from '../../components/common/StatusIndicator';
import SalaryInfoTab from '../../components/salary/SalaryInfoTab';
import {
  ArrowLeft, Mail, Phone, Building2, Briefcase, MapPin,
  User, Globe, Calendar, CreditCard, Shield, FileText, DollarSign, Upload, Check, AlertCircle, Trash2
} from 'lucide-react';

const TABS = [
  { id: 'resume',      label: 'Resume',       icon: FileText },
  { id: 'private',     label: 'Private Info',  icon: User },
  { id: 'salary',      label: 'Salary Info',   icon: DollarSign, adminOnly: true },
  { id: 'security',    label: 'Security',       icon: Shield },
];

function InfoRow({ label, value, mono = false }) {
  if (!value) return null;
  return (
    <div className="flex flex-col sm:flex-row sm:items-center py-2.5 border-b border-slate-100 last:border-0">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 sm:w-44 flex-shrink-0">{label}</span>
      <span className={`text-sm font-semibold text-slate-800 mt-0.5 sm:mt-0 ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  );
}

export default function EmployeeView() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [privateInfo, setPrivateInfo] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [activeTab, setActiveTab] = useState('resume');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resumeUrlInput, setResumeUrlInput] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeMsg, setResumeMsg] = useState(null);

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const loadEmployee = async () => {
    try {
      setLoading(true);
      const res = await employeeApi.getById(id);
      setEmployee(res.data.data);

      if (user?.role !== 'EMPLOYEE') {
        try {
          const privRes = await employeeApi.getPrivateInfo(id);
          setPrivateInfo(privRes.data.data);
        } catch (e) { /* ignore */ }
      }

      try {
        const docRes = await documentApi.getByEmployee(id);
        setDocuments(docRes.data.data || []);
      } catch (e) { /* ignore */ }

    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load employee profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadEmployee(); }, [id, user?.role]);

  const handleUploadResume = async (e) => {
    e.preventDefault();
    if (!resumeUrlInput.trim()) return;
    try {
      setUploadingResume(true);
      const fileName = resumeUrlInput.split('/').pop() || 'resume.pdf';
      await documentApi.add({
        employeeId: id,
        documentType: 'RESUME',
        fileName,
        fileSize: 524288,
        mimeType: 'application/pdf',
        storagePath: resumeUrlInput.trim()
      });
      setResumeMsg({ type: 'success', msg: 'Resume updated successfully!' });
      setResumeUrlInput('');
      loadEmployee();
    } catch (err) {
      setResumeMsg({ type: 'error', msg: err.response?.data?.message || 'Failed to upload resume' });
    } finally { setUploadingResume(false); }
  };

  const visibleTabs = TABS.filter(t => !t.adminOnly || isSuperAdmin);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
        <p className="text-lg font-bold text-slate-700">{error || 'Employee not found'}</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-sm text-brand-600 font-semibold">Go Back</button>
      </div>
    );
  }

  const initials = `${employee.first_name?.[0] || ''}${employee.last_name?.[0] || ''}`.toUpperCase();

  return (
    <div>
      {/* Back Navigation */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-sm text-slate-500 hover:text-slate-800 font-semibold mb-5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Employees</span>
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Profile Header */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            <div className="relative flex-shrink-0">
              {employee.avatar_url ? (
                <img src={employee.avatar_url} alt=""
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-white/20"
                  onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
              ) : null}
              <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-3xl font-black ring-4 ring-white/20 ${employee.avatar_url ? 'hidden' : 'flex'}`}>
                {initials}
              </div>
              <div className="absolute -bottom-2 -right-2 bg-white rounded-lg px-2 py-1 shadow-md">
                <StatusIndicator status={employee.liveStatus} size="sm" />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                {employee.first_name} {employee.last_name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <code className="text-xs font-mono bg-white/10 text-white/80 px-2.5 py-1 rounded-lg">
                  {employee.loginId || employee.employee_code}
                </code>
                <span className="text-xs bg-brand-500/20 text-brand-300 px-2.5 py-1 rounded-lg font-semibold">
                  {employee.employee_code}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
                {employee.work_email && (
                  <div className="flex items-center space-x-2 text-white/70">
                    <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs truncate">{employee.work_email}</span>
                  </div>
                )}
                {employee.work_mobile && (
                  <div className="flex items-center space-x-2 text-white/70">
                    <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs">{employee.work_mobile}</span>
                  </div>
                )}
                {employee.company_name && (
                  <div className="flex items-center space-x-2 text-white/70">
                    <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs">{employee.company_name}</span>
                  </div>
                )}
                {employee.designationTitle && (
                  <div className="flex items-center space-x-2 text-white/70">
                    <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs">{employee.designationTitle}</span>
                  </div>
                )}
                {employee.departmentName && (
                  <div className="flex items-center space-x-2 text-white/70">
                    <Globe className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs">{employee.departmentName}</span>
                  </div>
                )}
                {employee.work_location && (
                  <div className="flex items-center space-x-2 text-white/70">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs">{employee.work_location}</span>
                  </div>
                )}
                {employee.managerName && (
                  <div className="flex items-center space-x-2 text-white/70">
                    <User className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs">Reports to: {employee.managerName}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 px-6">
          <nav className="flex space-x-1 -mb-px overflow-x-auto">
            {visibleTabs.map(({ id: tabId, label, icon: Icon }) => (
              <button
                key={tabId}
                onClick={() => setActiveTab(tabId)}
                className={`flex items-center space-x-2 px-4 py-3.5 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tabId
                    ? 'border-brand-600 text-brand-700'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6 sm:p-8">
          
          {/* Resume Tab */}
          {activeTab === 'resume' && (
            <div className="space-y-6">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-700">Resume / CV Document</h3>
              
              {employee.resume_url ? (
                <div className="bg-slate-50 rounded-xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-brand-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Resume on File</p>
                        <p className="text-xs text-slate-500 truncate max-w-xs">{employee.resume_url}</p>
                      </div>
                    </div>
                    <a href={employee.resume_url} target="_blank" rel="noreferrer"
                      className="px-4 py-2 bg-brand-600 text-white text-xs font-bold rounded-xl hover:bg-brand-700 transition-colors">
                      View / Download Resume
                    </a>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-500">No resume document uploaded</p>
                </div>
              )}

              {/* Resume Upload / Replace Form */}
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Upload / Replace Resume Document</h4>
                
                {resumeMsg && (
                  <div className={`p-3 mb-3 rounded-xl text-xs font-semibold ${resumeMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    {resumeMsg.msg}
                  </div>
                )}

                <form onSubmit={handleUploadResume} className="flex gap-3">
                  <input
                    type="url"
                    value={resumeUrlInput}
                    onChange={e => setResumeUrlInput(e.target.value)}
                    placeholder="Enter document URL (e.g. https://storage.supabase.co/resumes/my_cv.pdf)"
                    className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <button type="submit" disabled={uploadingResume || !resumeUrlInput.trim()}
                    className="flex items-center space-x-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingResume ? 'Uploading...' : 'Save Resume'}</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Private Info Tab */}
          {activeTab === 'private' && (
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 mb-4">Private Information</h3>
              {privateInfo ? (
                <div className="divide-y divide-slate-100">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 mt-4">Personal Details</h4>
                      <InfoRow label="Date of Birth" value={privateInfo.date_of_birth ? new Date(privateInfo.date_of_birth).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : null} />
                      <InfoRow label="Gender" value={privateInfo.gender} />
                      <InfoRow label="Marital Status" value={privateInfo.marital_status} />
                      <InfoRow label="Nationality" value={privateInfo.nationality} />
                      <InfoRow label="Personal Email" value={privateInfo.personal_email} />
                      <InfoRow label="Residential Address" value={privateInfo.residential_address} />
                      <InfoRow label="Date of Joining" value={privateInfo.date_of_joining ? new Date(privateInfo.date_of_joining).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : null} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 mt-4">Bank & Statutory Details</h4>
                      <InfoRow label="Bank Name" value={privateInfo.bank_name} />
                      <InfoRow label="Account Number" value={privateInfo.bank_account_number} mono />
                      <InfoRow label="IFSC Code" value={privateInfo.bank_ifsc_code} mono />
                      <InfoRow label="PAN Number" value={privateInfo.pan_number} mono />
                      <InfoRow label="UAN Number" value={privateInfo.uan_number} mono />
                      <InfoRow label="Employee Code" value={privateInfo.employee_code} mono />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200">
                  <Shield className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Loading private information...</p>
                </div>
              )}
            </div>
          )}

          {/* Salary Info Tab (Super Admin Only) */}
          {activeTab === 'salary' && isSuperAdmin && (
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 mb-4">Salary Information</h3>
              <SalaryInfoTab employeeId={employee.id} />
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 mb-4">Security & Access</h3>
              <div className="space-y-4">
                <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-800">Login ID</p>
                      <code className="text-xs font-mono text-brand-700 mt-1 block">{employee.loginId}</code>
                    </div>
                    <Shield className="w-6 h-6 text-slate-300" />
                  </div>
                </div>
                <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-800">Password Status</p>
                      <p className="text-xs text-slate-500 mt-1">Password is managed by the employee via Security Tab</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">Secured</span>
                  </div>
                </div>
                <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-800">Account Status</p>
                      <p className="text-xs text-slate-500 mt-1">{employee.is_active !== false ? 'Active and able to login' : 'Account is deactivated'}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${employee.is_active !== false ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {employee.is_active !== false ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
