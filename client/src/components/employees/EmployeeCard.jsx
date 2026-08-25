import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusIndicator from '../common/StatusIndicator';
import { Mail, Phone, Building2, Briefcase } from 'lucide-react';

export default function EmployeeCard({ employee }) {
  const navigate = useNavigate();

  const handleClick = useCallback(() => {
    navigate(`/employees/${employee.id}`);
  }, [navigate, employee.id]);

  const initials = `${(employee.first_name || '')[0] || ''}${(employee.last_name || '')[0] || ''}`.toUpperCase();

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:border-brand-200 hover:-translate-y-0.5 cursor-pointer transition-all duration-200 overflow-hidden group"
    >
      {/* Status bar — color-coded top stripe */}
      <div className={`h-1 w-full ${
        employee.liveStatus === 'PRESENT' ? 'bg-emerald-400' :
        employee.liveStatus === 'ON_LEAVE' ? 'bg-sky-400' :
        employee.liveStatus === 'CHECKED_OUT' ? 'bg-slate-300' :
        'bg-amber-400'
      }`} />

      <div className="p-5">
        {/* Avatar + Status Row */}
        <div className="flex items-start justify-between mb-4">
          <div className="relative">
            {employee.avatar_url ? (
              <img
                src={employee.avatar_url}
                alt={`${employee.first_name} ${employee.last_name}`}
                className="w-14 h-14 rounded-xl object-cover ring-2 ring-slate-100"
                onError={e => { e.target.onerror = null; e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
              />
            ) : null}
            <div
              className={`w-14 h-14 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-white text-lg font-black ${employee.avatar_url ? 'hidden' : 'flex'}`}
            >
              {initials}
            </div>
          </div>
          <StatusIndicator status={employee.liveStatus} size="sm" />
        </div>

        {/* Employee Name */}
        <div className="mb-3">
          <h3 className="font-bold text-slate-900 text-sm leading-tight group-hover:text-brand-700 transition-colors">
            {employee.first_name} {employee.last_name}
          </h3>
          <p className="text-xs text-slate-500 font-mono mt-0.5">{employee.loginId || employee.employee_code}</p>
        </div>

        {/* Department & Designation */}
        <div className="space-y-1.5 mb-3">
          {employee.designationTitle && (
            <div className="flex items-center space-x-1.5 text-xs text-slate-600">
              <Briefcase className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span className="truncate font-medium">{employee.designationTitle}</span>
            </div>
          )}
          {employee.departmentName && (
            <div className="flex items-center space-x-1.5 text-xs text-slate-600">
              <Building2 className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span className="truncate">{employee.departmentName}</span>
            </div>
          )}
        </div>

        {/* Contact */}
        <div className="pt-3 border-t border-slate-100 space-y-1">
          {employee.work_email && (
            <div className="flex items-center space-x-1.5 text-xs text-slate-500">
              <Mail className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span className="truncate">{employee.work_email}</span>
            </div>
          )}
          {employee.work_mobile && (
            <div className="flex items-center space-x-1.5 text-xs text-slate-500">
              <Phone className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span>{employee.work_mobile}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
