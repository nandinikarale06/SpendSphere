import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Sparkles, Key, X, CheckCircle2 } from 'lucide-react';
import SpendSphereLogo from '@/components/ui/SpendSphereLogo';
import { dataService } from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { toast, ToastContainer } from '@/components/ui/Toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetNewPwd, setResetNewPwd] = useState('');

  const navigate = useNavigate();
  const { setUser, loadUserData } = useAppStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast('Please enter your email or use the Demo Account', 'warning');
      return;
    }
    setLoading(true);
    try {
      const user = await dataService.signIn(email, password);
      setUser(user);
      loadUserData(user.id);
      toast(`Welcome back, ${user.name}!`, 'success');
      navigate('/dashboard');
    } catch (err: any) {
      toast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    try {
      const user = await dataService.signIn('demo@spendsphere.app', '');
      setUser(user);
      loadUserData(user.id);
      toast('Logged in as Demo User ✓', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('demo@spendsphere.app');
    setPassword('demo1234');
    toast('Filled demo credentials! Click "Sign In" or "Try Demo"', 'info');
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim() || !resetNewPwd.trim()) {
      toast('Please enter email and new password', 'warning');
      return;
    }
    try {
      await dataService.resetPassword(resetEmail, resetNewPwd);
      toast('Password reset successfully! You can now sign in.', 'success');
      setShowForgotModal(false);
      setEmail(resetEmail);
      setPassword(resetNewPwd);
    } catch (err: any) {
      toast(err.message || 'Password reset failed', 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg">
      <ToastContainer />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center justify-center mb-4">
            <SpendSphereLogo size={42} showText textClassName="text-xl" />
          </Link>
          <h1 className="font-heading text-2xl font-bold text-text-primary">Sign In to SpendSphere</h1>
          <p className="text-xs text-text-muted mt-1">Access your expense ledger and Budget Orb</p>
        </div>

        <div className="glass-card p-6 sm:p-8 space-y-5">
          {/* 1-Click Instant Demo Access Box */}
          <div className="p-3.5 rounded-card bg-primary/10 border border-primary/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Sparkles size={14} /> Instant Demo Account
              </div>
              <p className="text-[11px] text-text-muted mt-0.5">
                Pre-loaded with 3 months of Indian expenses & budgets
              </p>
            </div>
            <button
              type="button"
              onClick={handleDemo}
              disabled={loading}
              className="btn-primary text-xs py-1.5 px-3 shrink-0 shadow-none hover:shadow-glow-sm"
            >
              Sign In Demo →
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-text-muted">Email Address</label>
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="text-[11px] text-primary hover:underline font-mono"
                >
                  Use: demo@spendsphere.app
                </button>
              </div>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input-field pl-10 text-sm"
                  placeholder="demo@spendsphere.app or your email"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-text-muted">Password</label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-[11px] text-secondary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-field pl-10 pr-10 text-sm"
                  placeholder="Your password (any for demo)"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-3 disabled:opacity-60"
            >
              {loading ? 'Authenticating...' : <><span>Sign In</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="text-center text-xs text-text-muted pt-2 border-t border-border-card">
            Don't have an account yet?{' '}
            <Link to="/signup" className="text-primary hover:underline font-semibold">
              Sign up free
            </Link>
          </p>
        </div>
      </motion.div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-6 w-full max-w-sm border border-border-card space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-sm text-text-primary flex items-center gap-2">
                  <Key size={16} className="text-secondary" /> Reset Password
                </h3>
                <button onClick={() => setShowForgotModal(false)} className="text-text-muted hover:text-text-primary p-1">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">Account Email</label>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={e => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">New Password</label>
                  <input
                    type="password"
                    value={resetNewPwd}
                    onChange={e => setResetNewPwd(e.target.value)}
                    placeholder="Min 8 characters"
                    className="input-field text-xs"
                    required
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="btn-secondary text-xs flex-1 py-2"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary text-xs flex-1 py-2">
                    Reset & Save
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
