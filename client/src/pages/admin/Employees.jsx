import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Users, RefreshCw, Filter } from 'lucide-react';
import { employeeApi } from '../../api/employeeApi';
import EmployeeCard from '../../components/employees/EmployeeCard';
import CreateEmployeeModal from '../../components/employees/CreateEmployeeModal';
import StatusIndicator from '../../components/common/StatusIndicator';

export default function AdminEmployees() {
  const [employees, setEmployees] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [departments, setDepartments] = useState([]);
  const [showCreate, setShowCreate] = useState(false);

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (search)       params.search       = search;
      if (statusFilter) params.status       = statusFilter;
      if (deptFilter)   params.departmentId = deptFilter;

      const res = await employeeApi.list(params);
      setEmployees(res.data.employees || []);
      setTotal(res.data.total || 0);
    } catch (e) {
      console.error('Failed to load employees:', e);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, deptFilter]);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  useEffect(() => {
    employeeApi.getDepartments().then(r => setDepartments(r.data.data || [])).catch(() => {});
  }, []);

  const statusCounts = {
    PRESENT:     employees.filter(e => e.liveStatus === 'PRESENT').length,
    ABSENT:      employees.filter(e => e.liveStatus === 'ABSENT').length,
    ON_LEAVE:    employees.filter(e => e.liveStatus === 'ON_LEAVE').length,
    CHECKED_OUT: employees.filter(e => e.liveStatus === 'CHECKED_OUT').length,
  };

  return (
    <div>
      {/* Page Header — Screenshot-Driven Layout */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Employees</h1>
          <p className="text-sm text-slate-500 mt-0.5">{total} total employee{total !== 1 ? 's' : ''}</p>
        </div>
        
        {/* NEW Button (Matching Screenshot) */}
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center space-x-2 px-5 py-2.5 bg-brand-600 text-white text-sm font-bold rounded-xl hover:bg-brand-700 transition-colors shadow-md shadow-brand-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>NEW</span>
        </button>
      </div>

      {/* Today's Headcount Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Present', status: 'PRESENT',     count: statusCounts.PRESENT,     color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
          { label: 'Absent',  status: 'ABSENT',      count: statusCounts.ABSENT,      color: 'bg-amber-50 border-amber-200 text-amber-700' },
          { label: 'On Leave',status: 'ON_LEAVE',    count: statusCounts.ON_LEAVE,    color: 'bg-sky-50 border-sky-200 text-sky-700' },
          { label: 'Checked Out', status: 'CHECKED_OUT', count: statusCounts.CHECKED_OUT, color: 'bg-slate-50 border-slate-200 text-slate-600' },
        ].map(({ label, status, count, color }) => (
          <button
            key={status}
            onClick={() => setStatusFilter(prev => prev === status ? '' : status)}
            className={`p-3 rounded-xl border text-left transition-all ${color} ${statusFilter === status ? 'ring-2 ring-offset-1 ring-current' : 'hover:shadow-sm'}`}
          >
            <p className="text-2xl font-black">{count}</p>
            <p className="text-xs font-semibold mt-0.5">{label} Today</p>
          </button>
        ))}
      </div>

      {/* Search + Filters Row (Matching Screenshot) */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search employees by name, email, or ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"
          />
        </div>

        {/* Department filter */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <select
            value={deptFilter}
            onChange={e => setDeptFilter(e.target.value)}
            className="pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none cursor-pointer shadow-sm"
          >
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>

        {/* Refresh */}
        <button
          onClick={fetchEmployees}
          className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-brand-600 hover:border-brand-200 transition-colors shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Employee Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 shadow-sm animate-pulse h-52">
              <div className="h-1 bg-slate-200 rounded-t-2xl" />
              <div className="p-5 space-y-3">
                <div className="w-14 h-14 bg-slate-200 rounded-xl"></div>
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-3 bg-slate-100 rounded w-1/2"></div>
                <div className="h-3 bg-slate-100 rounded w-2/3"></div>
              </div>
            </div>
          ))}
        </div>
      ) : employees.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-700">No employees found</h3>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            {search || statusFilter || deptFilter
              ? 'Try adjusting your search or filters'
              : 'Create your first employee to get started'}
          </p>
          {!search && !statusFilter && !deptFilter && (
            <button
              onClick={() => setShowCreate(true)}
              className="px-5 py-2.5 bg-brand-600 text-white text-sm font-bold rounded-xl hover:bg-brand-700 transition-colors"
            >
              <Plus className="w-4 h-4 inline mr-1.5" />
              Create First Employee
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {employees.map(emp => (
              <EmployeeCard key={emp.id} employee={emp} />
            ))}
          </div>
          {/* Active Filter Banner */}
          {(statusFilter || deptFilter) && (
            <div className="mt-4 flex items-center space-x-2">
              <span className="text-xs text-slate-500">Filters active:</span>
              {statusFilter && (
                <button onClick={() => setStatusFilter('')}
                  className="flex items-center space-x-1 px-2.5 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-200">
                  <span>{statusFilter}</span><span>×</span>
                </button>
              )}
              {deptFilter && (
                <button onClick={() => setDeptFilter('')}
                  className="flex items-center space-x-1 px-2.5 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-200">
                  <span>{departments.find(d => d.id === deptFilter)?.name}</span><span>×</span>
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Create Employee Modal */}
      {showCreate && (
        <CreateEmployeeModal
          onClose={() => setShowCreate(false)}
          onSuccess={fetchEmployees}
        />
      )}
    </div>
  );
}
