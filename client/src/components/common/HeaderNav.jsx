import React, { useState, useRef, useEffect, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../api/notificationApi';
import { User, LogOut, ChevronDown, Bell, Clock, Calendar, Users, Building2, Check, ExternalLink } from 'lucide-react';

export default function HeaderNav() {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const dropdownRef = useRef(null);
  const notifRef    = useRef(null);
  const navigate    = useNavigate();

  const fetchNotifs = useCallback(async () => {
    if (!user) return;
    try {
      const res = await notificationApi.get();
      setNotifications(res.data.data.notifications || []);
      setUnreadCount(res.data.data.unreadCount || 0);
    } catch (e) { /* ignore */ }
  }, [user]);

  useEffect(() => { fetchNotifs(); }, [fetchNotifs]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);
      fetchNotifs();
    } catch (e) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      fetchNotifs();
    } catch (e) {}
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isHr         = user?.role === 'HR_OFFICER';
  const isEmployee   = user?.role === 'EMPLOYEE';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Navigation */}
          <div className="flex items-center space-x-8">
            <NavLink to={isEmployee ? "/home" : "/employees"} className="flex items-center space-x-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 to-brand-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-brand-500/20">
                OI
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight text-slate-900 block leading-tight">Odoo India</span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-brand-600 block">HRMS Portal</span>
              </div>
            </NavLink>

            {/* Nav Links */}
            <nav className="hidden md:flex space-x-1">
              {!isEmployee ? (
                <>
                  <NavLink to="/employees" className={({ isActive }) => `flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}>
                    <Users className="w-4 h-4" /><span>Employees</span>
                  </NavLink>
                  <NavLink to="/attendance" className={({ isActive }) => `flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}>
                    <Clock className="w-4 h-4" /><span>Attendance</span>
                  </NavLink>
                  <NavLink to="/time-off" className={({ isActive }) => `flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}>
                    <Calendar className="w-4 h-4" /><span>Time Off</span>
                  </NavLink>
                  {isSuperAdmin && (
                    <NavLink to="/payroll" className={({ isActive }) => `flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}>
                      <span className="font-mono font-bold text-xs">₹</span><span>Payroll</span>
                    </NavLink>
                  )}
                </>
              ) : (
                <>
                  <NavLink to="/home" className={({ isActive }) => `flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}>
                    <Building2 className="w-4 h-4" /><span>Overview</span>
                  </NavLink>
                  <NavLink to="/employee/attendance" className={({ isActive }) => `flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}>
                    <Clock className="w-4 h-4" /><span>My Attendance</span>
                  </NavLink>
                  <NavLink to="/employee/time-off" className={({ isActive }) => `flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}>
                    <Calendar className="w-4 h-4" /><span>My Time Off</span>
                  </NavLink>
                  <NavLink to="/employee/payslips" className={({ isActive }) => `flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}>
                    <span className="font-mono font-bold text-xs">₹</span><span>My Payslips</span>
                  </NavLink>
                </>
              )}
            </nav>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center space-x-3">
            
            {/* Notification Bell Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-800">Notifications</span>
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAllRead} className="text-[11px] font-bold text-brand-600 hover:text-brand-800">
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {!notifications.length ? (
                      <div className="p-6 text-center text-xs text-slate-400 font-medium">No notifications</div>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} onClick={() => handleMarkRead(n.id)}
                          className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer ${!n.is_read ? 'bg-brand-50/30' : ''}`}>
                          <div className="flex items-start justify-between">
                            <p className="text-xs font-bold text-slate-800">{n.title}</p>
                            {!n.is_read && <span className="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0 mt-1" />}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleDateString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Role Badge */}
            <span className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              isSuperAdmin ? 'bg-purple-100 text-purple-800' : isHr ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {user?.role?.replace('_', ' ')}
            </span>

            {/* Profile Avatar Menu */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-2 p-1.5 rounded-full hover:bg-slate-100 transition-colors focus:outline-none"
              >
                <img
                  src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                  alt=""
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-200"
                />
                <ChevronDown className="w-4 h-4 text-slate-500 hidden sm:block" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-sm font-bold text-slate-800 truncate">{user?.name || 'User'}</p>
                    <p className="text-xs text-slate-500 font-mono truncate">{user?.loginId || user?.email}</p>
                  </div>
                  <button
                    onClick={() => { setDropdownOpen(false); navigate(isEmployee ? '/employee/profile' : `/employees/${user?.employeeId}`); }}
                    className="w-full flex items-center space-x-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-700 transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold">My Profile</span>
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button onClick={handleLogout} className="w-full flex items-center space-x-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                    <LogOut className="w-4 h-4 text-red-500" />
                    <span className="font-semibold">Log Out</span>
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
}
