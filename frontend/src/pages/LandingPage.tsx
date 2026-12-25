import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Shield, TrendingUp, Bell, BarChart3, Zap, Lock, Star, ArrowRight } from 'lucide-react';
import SpendSphereLogo from '@/components/ui/SpendSphereLogo';
import { dataService } from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { toast } from '@/components/ui/Toast';
import { ToastContainer } from '@/components/ui/Toast';

const features = [
  { icon: '🔮', title: 'Budget Orb', desc: 'A living 3D orb shows your monthly budget health at a glance. Colors shift as you spend.' },
  { icon: '🤔', title: 'Can I Afford This?', desc: 'Type any item and instantly see if you can afford it — with smart suggestions.' },
  { icon: '📊', title: 'Category Reports', desc: 'Beautiful charts, heatmaps, and PDF exports for every spending category.' },
  { icon: '🔔', title: 'Smart Alerts', desc: 'Real-time alerts at 50%, 80%, 100% of budgets. Unusual expense detection.' },
  { icon: '🏥', title: 'Health Score', desc: 'Your financial health scored 0-100 with transparent factor breakdowns.' },
  { icon: '📅', title: 'Bill Manager', desc: 'Track upcoming bills, get reminders, and see your safe-to-spend after bills.' },
];

const security = [
  { icon: <Lock size={20} />, title: 'Salted SHA-256 Auth', desc: 'Passwords hashed with per-user salts using the browser Web Crypto API.' },
  { icon: <Shield size={20} />, title: 'Private Local Storage', desc: 'Per-user isolated financial records stored privately in your browser.' },
  { icon: <Zap size={20} />, title: 'HTTPS + Security Headers', desc: 'Delivered over HTTPS with strict framing, MIME, and referrer policies.' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { setUser, loadUserData } = useAppStore();

  const handleTryDemo = async () => {
    try {
      const user = await dataService.signIn('demo@spendsphere.app', '');
      setUser(user);
      loadUserData(user.id);
      navigate('/dashboard');
    } catch (e: any) {
      toast(e.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text-primary overflow-x-hidden">
      <ToastContainer />
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-bg/80 backdrop-blur-md border-b border-border-card">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <SpendSphereLogo size={34} showText textClassName="text-lg" />
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/login')} className="btn-ghost text-sm">Login</button>
          <button onClick={() => navigate('/signup')} className="btn-primary text-sm py-2 px-4">Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-28 pb-20 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
        </div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="relative z-10 max-w-4xl mx-auto">
          <span className="inline-block text-xs font-mono text-secondary border border-secondary/30 bg-secondary/10 px-3 py-1 rounded-full mb-6">
            ✨ Premium Expense Tracker
          </span>
          <h1 className="font-heading text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Track.{' '}
            <span className="bg-main-gradient bg-clip-text text-transparent">Budget.</span>{' '}
            Thrive.
          </h1>
          <p className="text-xl text-text-muted max-w-2xl mx-auto mb-10">
            SpendSphere gives you a living view of your finances — animated orbs, smart alerts, 
            and an AI-style affordability simulator. Built for India.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
              onClick={handleTryDemo}
              className="btn-primary flex items-center gap-2 text-lg px-8 py-4"
            >
              <Star size={18} /> Try Demo Free
            </motion.button>
            <button onClick={() => navigate('/signup')} className="btn-secondary flex items-center gap-2 text-lg px-8 py-4">
              Get Started <ArrowRight size={18} />
            </button>
          </div>
          <p className="text-xs text-text-muted mt-4">No credit card needed · Demo data pre-loaded · 100% free</p>
        </motion.div>

        {/* Animated Signature Orb Preview */}
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.3 }} className="mt-16 flex justify-center">
          <div className="relative w-64 h-64 flex items-center justify-center">
            {/* Ambient Multi-Spectral Bloom */}
            <div className="absolute inset-0 rounded-full bg-radial-cyan blur-3xl opacity-60 animate-pulse_glow" />
            <div className="absolute inset-4 rounded-full bg-radial-violet blur-2xl opacity-50" />

            <svg viewBox="0 0 240 240" className="w-full h-full overflow-visible" style={{ filter: 'drop-shadow(0 0 35px rgba(52,211,153,0.35))' }}>
              <defs>
                <radialGradient id="landOrbBg" cx="35%" cy="30%">
                  <stop offset="0%" stopColor="#1E284A" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#121829" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#0B0F1A" stopOpacity="1" />
                </radialGradient>
                <linearGradient id="landLiquidGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.95" />
                  <stop offset="20%" stopColor="#34D399" stopOpacity="0.9" />
                  <stop offset="70%" stopColor="#22D3EE" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#0B0F1A" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="landSpecular" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
                  <stop offset="50%" stopColor="#67E8F9" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="landArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7C5CFF" />
                  <stop offset="50%" stopColor="#34D399" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>
                <clipPath id="landClip"><circle cx="120" cy="120" r="88" /></clipPath>
              </defs>

              {/* Faint Cosmic Elliptical Coordinates */}
              <ellipse cx="120" cy="120" rx="116" ry="48" transform="rotate(-30 120 120)" fill="none" stroke="rgba(124, 92, 255, 0.28)" strokeWidth="1" strokeDasharray="3 7" />
              <ellipse cx="120" cy="120" rx="118" ry="52" transform="rotate(40 120 120)" fill="none" stroke="rgba(34, 211, 238, 0.25)" strokeWidth="0.9" strokeDasharray="2 6" />

              {/* Outer Ticked Energy Ring */}
              <circle cx="120" cy="120" r="96" fill="none" stroke="url(#landArcGrad)" strokeWidth="1.2" strokeDasharray="1 8" opacity="0.65" />

              {/* Glass Sphere Deep Base */}
              <circle cx="120" cy="120" r="88" fill="url(#landOrbBg)" />

              {/* Liquid Wave Filling with Glass Clip */}
              <g clipPath="url(#landClip)">
                <ellipse cx="120" cy="168" rx="98" ry="46" fill="url(#landLiquidGrad)" opacity="0.85" />
                {/* Internal Specular Curved Crescent */}
                <ellipse cx="120" cy="65" rx="55" ry="24" fill="url(#landSpecular)" />
              </g>

              {/* Glass Rim Border */}
              <circle cx="120" cy="120" r="88" fill="none" stroke="rgba(124, 92, 255, 0.5)" strokeWidth="1.5" style={{ filter: 'drop-shadow(0 0 10px rgba(52,211,153,0.3))' }} />

              {/* Progress Arc */}
              <circle cx="120" cy="120" r="82" fill="none" stroke="#34D399" strokeWidth="3.5" strokeDasharray="515" strokeDashoffset="140" strokeLinecap="round" transform="rotate(-90 120 120)" style={{ filter: 'drop-shadow(0 0 6px #34D399)' }} />

              {/* Central Financial Metrics */}
              <text x="120" y="105" textAnchor="middle" fill="#F1F5F9" fontSize="19" fontFamily="Space Grotesk, sans-serif" fontWeight="700" style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.9))' }}>₹48,250</text>
              <text x="120" y="122" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="Inter, sans-serif" fontWeight="500">remaining to spend</text>
              <text x="120" y="138" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontFamily="Inter, sans-serif">18 days left in month</text>

              {/* Safe Daily Pill */}
              <g transform="translate(64, 148)">
                <rect width="112" height="20" rx="10" fill="rgba(18, 24, 41, 0.9)" stroke="#34D399" strokeWidth="1" strokeOpacity="0.5" />
                <circle cx="10" cy="10" r="2.5" fill="#34D399" />
                <text x="18" y="13.5" fill="#34D399" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">Safe: ₹2,680/d</text>
              </g>

              {/* Starlight Nodes */}
              <circle cx="120" cy="32" r="2" fill="#FFFFFF" style={{ filter: 'drop-shadow(0 0 4px #22D3EE)' }} />
              <circle cx="208" cy="120" r="1.8" fill="#22D3EE" />
              <circle cx="32" cy="120" r="1.8" fill="#7C5CFF" />
            </svg>

            {/* Orbiting Category Moons */}
            {[
              { color: '#FB923C', size: 14, r: 114, offset: 0, label: 'Food' },
              { color: '#F472B6', size: 12, r: 122, offset: 120, label: 'Shopping' },
              { color: '#38BDF8', size: 10, r: 118, offset: 240, label: 'Transport' },
            ].map((moon, i) => (
              <div
                key={i}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{
                  animation: `orbit ${7 + i * 2.5}s linear infinite`,
                  animationDelay: `${i * -2.2}s`,
                }}
              >
                <div
                  style={{
                    width: moon.size,
                    height: moon.size,
                    background: moon.color,
                    borderRadius: '50%',
                    boxShadow: `0 0 14px ${moon.color}, 0 0 4px #FFFFFF`,
                    border: '1.5px solid rgba(255,255,255,0.7)',
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: `translateX(${moon.r}px) translateY(-50%)`,
                  }}
                />
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 max-w-6xl mx-auto">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="font-heading text-3xl font-bold text-center mb-12">
          Everything you need to <span className="bg-main-gradient bg-clip-text text-transparent">master your money</span>
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="glass-card p-6 hover:shadow-glow hover:-translate-y-1 transition-all duration-300">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-heading font-semibold text-lg text-text-primary mb-2">{f.title}</h3>
              <p className="text-sm text-text-muted">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="py-20 px-4 bg-surface/50">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
            <div className="inline-flex items-center gap-2 text-success text-sm font-medium bg-success/10 border border-success/30 px-4 py-2 rounded-full mb-4">
              <Shield size={16} /> Enterprise-Grade Security
            </div>
            <h2 className="font-heading text-3xl font-bold">Your data is <span className="text-success">safe with us</span></h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {security.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass-card p-6 text-center border border-success/20">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success/10 text-success mb-4">{s.icon}</div>
                <h3 className="font-heading font-semibold mb-2">{s.title}</h3>
                <p className="text-sm text-text-muted">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-2xl mx-auto">
          <h2 className="font-heading text-4xl font-bold mb-6">Start tracking in <span className="bg-main-gradient bg-clip-text text-transparent">30 seconds</span></h2>
          <p className="text-text-muted mb-8">No setup needed. Try the demo to see SpendSphere in action with real-looking data.</p>
          <button onClick={handleTryDemo} className="btn-primary flex items-center gap-2 mx-auto text-lg px-10 py-4">
            <Star size={18} /> Try Demo Now
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-4 border-t border-border-card text-center text-xs text-text-muted">
        <p>SpendSphere © 2026 · Built with React + TypeScript + Vite · <span className="text-primary">Midnight Aurora</span> Design</p>
      </footer>
    </div>
  );
}
