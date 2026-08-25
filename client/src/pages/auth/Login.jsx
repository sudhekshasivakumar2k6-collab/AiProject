import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, User, AlertCircle, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function Login() {
  const [loginIdOrEmail, setLoginIdOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If already logged in, redirect
  React.useEffect(() => {
    if (user) {
      if (user.mustChangePassword) {
        navigate('/change-password', { replace: true });
      } else if (user.role === 'EMPLOYEE') {
        navigate('/home', { replace: true });
      } else {
        navigate('/employees', { replace: true });
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!loginIdOrEmail.trim() || !password.trim()) {
      setError('Please provide both Login ID / Email and Password.');
      return;
    }

    try {
      setError('');
      setLoading(true);
      const loggedUser = await login(loginIdOrEmail, password);
      
      if (loggedUser.mustChangePassword) {
        navigate('/change-password', { replace: true });
      } else if (loggedUser.role === 'EMPLOYEE') {
        navigate('/home', { replace: true });
      } else {
        navigate('/employees', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (identifier, pass) => {
    setLoginIdOrEmail(identifier);
    setPassword(pass);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        
        {/* App / Web Logo (Matching Screenshot Wireframe) */}
        <div className="flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-700 via-brand-600 to-brand-500 flex items-center justify-center text-white font-black text-3xl shadow-xl shadow-brand-500/30 ring-4 ring-white">
            OI
          </div>
          <h2 className="mt-4 text-center text-2xl font-black text-slate-900 tracking-tight">
            Odoo India HRMS
          </h2>
          <p className="mt-1 text-center text-xs font-semibold text-slate-500 tracking-wide uppercase">
            Human Resource Management Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="mt-8 bg-white py-8 px-6 sm:px-10 shadow-xl shadow-slate-200/80 rounded-2xl border border-slate-200/80">
          
          {error && (
            <div className="mb-5 flex items-center space-x-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            
            {/* Login ID / Email Field */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Login ID / Email
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={loginIdOrEmail}
                  onChange={(e) => setLoginIdOrEmail(e.target.value)}
                  placeholder="e.g. OIJODO20220001 or admin@odooindia.com"
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Password
                </label>
              </div>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Sign In Button (Following Screenshot) */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all shadow-md shadow-slate-900/20 disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>SIGN IN</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Wireframe Reference Note for "Don't have an Account? Sign Up" */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500 font-medium">
              Don't have an Account? <span className="text-slate-400">Sign Up</span>
            </p>
            <p className="mt-1 text-[11px] text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200/60 inline-block font-medium">
              🔒 Enterprise Security: Accounts are provisioned exclusively by authorized HR/Admin.
            </p>
          </div>

          {/* 1-Click Demo Accounts for Easy Testing */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            <p className="text-[11px] uppercase font-bold tracking-wider text-slate-400 text-center mb-2.5">
              Quick 1-Click Role Testing
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin('admin@odooindia.com', 'Password@123')}
                className="px-2 py-1.5 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 rounded-lg text-xs font-bold text-center transition-colors"
              >
                Super Admin
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('hr@odooindia.com', 'Password@123')}
                className="px-2 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-lg text-xs font-bold text-center transition-colors"
              >
                HR Officer
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('john.doe@odooindia.com', 'Password@123')}
                className="px-2 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-lg text-xs font-bold text-center transition-colors"
              >
                Employee
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
