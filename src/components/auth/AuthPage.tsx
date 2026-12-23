import React, { useState } from 'react';
import { useLabPulse } from '../../context/LabPulseContext';
import { UserRole } from '../../types';
import { 
  Building2, 
  ShieldCheck, 
  Lock, 
  Mail, 
  User, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  Briefcase,
  AlertCircle
} from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { login, signup, addToast } = useLabPulse();

  // Mode: 'login' | 'signup'
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // Role: 'student' | 'lecturer' | 'admin'
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Signup Form State
  const [signupName, setSignupName] = useState('');
  const [signupId, setSignupId] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupDepartment, setSignupDepartment] = useState('Department of Software Engineering, FCSIT');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Loading & Error States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Synchronize department defaults when role changes
  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMessage(null);
    if (role === 'student') {
      setSignupDepartment('Department of Software Engineering, FCSIT');
    } else if (role === 'lecturer') {
      setSignupDepartment('Department of Artificial Intelligence, FCSIT');
    } else {
      setSignupDepartment('FCSIT Central Laboratory Operations Office');
    }
  };

  // Login submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const identifier = loginIdentifier.trim();
    if (!identifier) {
      setErrorMessage('Please enter your Matric Number, Staff ID, or Institutional Email.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const res = login({
        identifier,
        password: loginPassword,
        role: selectedRole
      });
      setIsSubmitting(false);
      if (!res.success) {
        setErrorMessage(res.message);
      }
    }, 350);
  };

  // Sign up submission
  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!signupName.trim()) {
      setErrorMessage('Please enter your full official name.');
      return;
    }

    if (!signupId.trim()) {
      setErrorMessage(
        selectedRole === 'student'
          ? 'Please enter your 8-digit Siswa Matric Number.'
          : 'Please enter your Staff or Officer Directory ID.'
      );
      return;
    }

    if (!signupEmail.trim() || !signupEmail.includes('@')) {
      setErrorMessage('Please enter a valid institutional email address.');
      return;
    }

    if (signupPassword.length > 0 && signupPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setErrorMessage('Passwords do not match. Please verify your password confirmation.');
      return;
    }

    if (!agreeTerms) {
      setErrorMessage('You must agree to the FCSIT Laboratory Safety & Equipment Care policy to continue.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const res = signup({
        name: signupName,
        role: selectedRole,
        matricOrStaffId: signupId,
        email: signupEmail,
        department: signupDepartment,
        password: signupPassword
      });
      setIsSubmitting(false);
      if (!res.success) {
        setErrorMessage(res.message);
      }
    }, 400);
  };

  const handleForgotPassword = () => {
    addToast(
      'Password Reset Protocol',
      'Please consult the FCSIT IT Helpdesk at helpdesk.fcsit@um.edu.my or visit Block A Level 2.',
      'info'
    );
  };

  return (
    <div className="pulse-auth-layout">
      <div className="pulse-auth-brand">
        <span className="pulse-auth-mark" aria-hidden="true">LP</span>
        <h1>LabPulse</h1>
        <span>Universiti Malaya</span>
      </div>
      <div className="pulse-auth-content">
        <div className="pulse-auth-card">
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl mb-6 border border-slate-200/70">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setErrorMessage(null);
              }}
              className={`py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                authMode === 'login'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setErrorMessage(null);
              }}
              className={`py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create account
            </button>
          </div>

          {/* Role Segment Selector */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-800">
                Select role
              </label>
              <span className="text-xs font-mono text-slate-400">
                {selectedRole === 'student' && 'Student portal'}
                {selectedRole === 'lecturer' && 'Academic supervisor'}
                {selectedRole === 'admin' && 'Technical officer'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleRoleSelect('student')}
                className={`py-2 px-2.5 rounded-lg text-center text-xs font-medium transition-colors border cursor-pointer ${
                  selectedRole === 'student'
                    ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Student
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('lecturer')}
                className={`py-2 px-2.5 rounded-lg text-center text-xs font-medium transition-colors border cursor-pointer ${
                  selectedRole === 'lecturer'
                    ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Staff
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('admin')}
                className={`py-2 px-2.5 rounded-lg text-center text-xs font-medium transition-colors border cursor-pointer ${
                  selectedRole === 'admin'
                    ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Officer
              </button>
            </div>

          </div>

          {/* Error Alert Banner */}
          {errorMessage && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 1. SIGN IN FORM */}
          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Identifier Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  {selectedRole === 'student'
                    ? 'Matric number or email'
                    : selectedRole === 'lecturer'
                    ? 'Staff ID or email'
                    : 'Officer ID or email'}
                </label>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder={
                      selectedRole === 'student'
                        ? 'e.g., 25005870 or student@siswa.um.edu.my'
                        : selectedRole === 'lecturer'
                        ? 'e.g., UM-STAFF-19842 or staff@um.edu.my'
                        : 'e.g., UM-OFFICER-0419 or officer@um.edu.my'
                    }
                    className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-800">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs font-normal text-slate-500 hover:text-slate-900 underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-3 pr-16 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 text-slate-900 placeholder:text-slate-400"
                  />
                  <button data-text-control
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {/* Workstation Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded text-slate-900 focus:ring-0 border-slate-300 w-3.5 h-3.5"
                  />
                  <span className="text-xs text-slate-600 font-normal">
                    Remember this session on this workstation
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>Sign in to LabPulse</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            /* 2. CREATE ACCOUNT FORM (SIGN UP) */
            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Full official name (as in identity card)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="e.g., Sarah Tan Jia Ying"
                    className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Matric or Staff ID */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  {selectedRole === 'student'
                    ? 'Siswa matric number'
                    : selectedRole === 'lecturer'
                    ? 'Staff directory ID'
                    : 'Technical staff ID'}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={signupId}
                    onChange={(e) => setSignupId(e.target.value)}
                    placeholder={
                      selectedRole === 'student'
                        ? 'e.g., 25009184'
                        : selectedRole === 'lecturer'
                        ? 'e.g., UM-STAFF-20412'
                        : 'e.g., UM-TECH-0881'
                    }
                    className="w-full pl-9 pr-3 py-2 text-xs font-mono font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Institutional email address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder={
                      selectedRole === 'student'
                        ? 'name@siswa.um.edu.my'
                        : 'name@um.edu.my'
                    }
                    className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Department Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Academic department / division
                </label>
                <select
                  value={signupDepartment}
                  onChange={(e) => setSignupDepartment(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 text-slate-900"
                >
                  <option value="Department of Software Engineering, FCSIT">
                    Department of Software Engineering
                  </option>
                  <option value="Department of Artificial Intelligence, FCSIT">
                    Department of Artificial Intelligence
                  </option>
                  <option value="Department of Computer Systems & Networking, FCSIT">
                    Department of Computer Systems & Networking
                  </option>
                  <option value="Department of Information Systems, FCSIT">
                    Department of Information Systems
                  </option>
                  <option value="FCSIT Central Laboratory Operations Office">
                    FCSIT Central Laboratory Operations Office
                  </option>
                </select>
              </div>

              {/* Password & Confirm */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    required
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="pt-1">
                <label className="flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 rounded text-slate-900 focus:ring-0 border-slate-300 w-3.5 h-3.5"
                  />
                  <span className="text-xs text-slate-600 leading-normal">
                    I agree to comply with Universiti Malaya FCSIT Laboratory Rules, Equipment Care, and Asset Security Policies.
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                <span>Create account</span>
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

        </div>

        {authMode === 'login' && (
          <section aria-label="Demo accounts" className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-900">Try a demo account</h2>
            <div className="grid grid-cols-3 gap-2">
              {[
                { role: 'student', label: 'Student' },
                { role: 'lecturer', label: 'Staff' },
                { role: 'admin', label: 'Officer' },
              ].map(({ role, label }) => (
                <a
                  key={role}
                  href={`?demo=${role}`}
                  className="rounded-lg border border-slate-200 px-2 py-2 text-center text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 active:bg-slate-200"
                >
                  {label}
                </a>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
};

