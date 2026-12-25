import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight } from 'lucide-react';
import SpendSphereLogo from '@/components/ui/SpendSphereLogo';
import { dataService } from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { toast, ToastContainer } from '@/components/ui/Toast';

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: '8+ chars', ok: password.length >= 8 },
    { label: 'Uppercase', ok: /[A-Z]/.test(password) },
    { label: 'Lowercase', ok: /[a-z]/.test(password) },
    { label: 'Number', ok: /\d/.test(password) },
    { label: 'Symbol', ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const label = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][score];
  const colors = ['', 'bg-danger', 'bg-warning', 'bg-warning', 'bg-success', 'bg-success'];
  return password ? (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">
        {checks.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < score ? colors[score] : 'bg-border-card'}`} />
        ))}
      </div>
      <p className="text-xs text-text-muted">{label}</p>
    </div>
  ) : null;
}

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser, loadUserData } = useAppStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email || !password) { toast('Please fill in all fields', 'warning'); return; }
    if (password.length < 8) { toast('Password must be at least 8 characters', 'warning'); return; }
    setLoading(true);
    try {
      const user = await dataService.signUp(email, password, name.trim());
      setUser(user);
      loadUserData(user.id);
      toast('Account created! Welcome to SpendSphere 🎉', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      toast(err.message || 'Signup failed', 'error');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg">
      <ToastContainer />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center mb-6">
            <SpendSphereLogo size={42} showText textClassName="text-xl" />
          </Link>
          <h1 className="font-heading text-3xl font-bold">Create your account</h1>
          <p className="text-text-muted mt-2">Start tracking your expenses today</p>
        </div>
        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input type="text" value={name} onChange={e => setName(e.target.value)}
                  className="input-field pl-10" placeholder="Your name" autoComplete="name" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="input-field pl-10" placeholder="you@example.com" autoComplete="email" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input type={showPwd ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  className="input-field pl-10 pr-10" placeholder="Min. 8 characters" autoComplete="new-password" />
                <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <PasswordStrength password={password} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? 'Creating account...' : <><span>Create Account</span><ArrowRight size={16} /></>}
            </button>
          </form>
          <p className="text-center text-sm text-text-muted mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
