import { useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  User, Shield, Lock, Download, Trash2, Key, Smartphone,
  CheckCircle2, AlertTriangle, LogOut
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { dataService } from '@/services/dataService';
import { toast } from '@/components/ui/Toast';

export default function ProfilePage() {
  const { user, setUser } = useAppStore();
  const navigate = useNavigate();

  // Profile Edit Form
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  // Password Change
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    dataService.updateProfile(user.id, { name, email });
    setUser({ ...user, name, email });
    toast('Profile updated successfully', 'success');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await dataService.changePassword(user.id, oldPassword, newPassword);
      toast('Password changed successfully', 'success');
      setOldPassword('');
      setNewPassword('');
    } catch (err: any) {
      toast(err.message || 'Failed to change password', 'error');
    }
  };

  const handleDownloadAllData = () => {
    if (!user) return;
    const allData = dataService.exportAllData(user.id);
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(allData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `SpendSphere_Data_${user.id}_${format(new Date(), 'yyyy-MM-dd')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
    toast('All personal records downloaded (JSON)', 'success');
  };

  const handleDeleteAccount = () => {
    if (!user) return;
    dataService.deleteAccount(user.id);
    useAppStore.setState({ user: null, expenses: [], budgets: {}, bills: [], alerts: [], goals: [], wishlist: [] });
    toast('Account and all associated records permanently erased', 'info');
    navigate('/signup');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="page-title">Profile & Security Center</h1>
        <p className="text-xs text-text-muted mt-1">
          Manage your identity, authentication credentials, and personal data exports.
        </p>
      </div>

      {/* Security Architecture Badge Section */}
      <div className="glass-card p-5 border border-success/30 bg-success/5 space-y-3">
        <div className="flex items-center gap-2 text-success font-semibold text-xs uppercase tracking-wider">
          <Shield size={16} /> Privacy &amp; Local Data Isolation
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-surface/80 p-3 rounded-input border border-border-card">
            <span className="font-bold text-text-primary block mb-1">Per-User Data Isolation</span>
            <p className="text-text-muted">Every record in browser storage is namespaced strictly by your unique <code>userId</code> key.</p>
          </div>
          <div className="bg-surface/80 p-3 rounded-input border border-border-card">
            <span className="font-bold text-text-primary block mb-1">Salted SHA-256 Hashing</span>
            <p className="text-text-muted">Passwords are hashed client-side using a random 16-byte salt and the Web Crypto API before saving.</p>
          </div>
          <div className="bg-surface/80 p-3 rounded-input border border-border-card">
            <span className="font-bold text-text-primary block mb-1">Zero Frontend Secrets</span>
            <p className="text-text-muted">No API keys or cloud credentials are bundled in the client. Export or erase your data anytime.</p>
          </div>
        </div>
      </div>

      {/* Profile Details Form */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="font-heading font-semibold text-sm text-text-primary flex items-center gap-2">
          <User size={16} className="text-primary" /> Profile Information
        </h2>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-text-muted mb-1 block">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="input-field text-sm"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-text-muted mb-1 block">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="input-field text-sm"
                required
              />
            </div>
          </div>
          <button type="submit" className="btn-primary text-xs py-2 px-4">
            Update Profile
          </button>
        </form>
      </div>

      {/* Change Password Form */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="font-heading font-semibold text-sm text-text-primary flex items-center gap-2">
          <Key size={16} className="text-secondary" /> Change Password
        </h2>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-text-muted mb-1 block">Current Password</label>
              <input
                type="password"
                value={oldPassword}
                onChange={e => setOldPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field text-sm"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-text-muted mb-1 block">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="input-field text-sm"
                required
              />
            </div>
          </div>
          <button type="submit" className="btn-secondary text-xs py-2 px-4">
            Update Password
          </button>
        </form>
      </div>

      {/* Login Activity / Active Sessions */}
      <div className="glass-card p-6 space-y-3">
        <h2 className="font-heading font-semibold text-sm text-text-primary flex items-center gap-2">
          <Smartphone size={16} className="text-accent" /> Recent Authentication Activity
        </h2>
        <div className="space-y-2">
          {(user?.loginActivity || []).slice(0, 3).map((act, i) => (
            <div key={i} className="p-3 bg-surface rounded-input border border-border-card flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-text-primary block">{act.device || 'Web Browser'}</span>
                <span className="text-text-muted">{act.location} · {format(new Date(act.timestamp), 'PPpp')}</span>
              </div>
              <span className="text-success flex items-center gap-1 font-mono text-[11px]">
                <CheckCircle2 size={12} /> Active
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Data Export & Danger Zone */}
      <div className="glass-card p-6 space-y-4 border border-danger/30">
        <h2 className="font-heading font-semibold text-sm text-danger flex items-center gap-2">
          <AlertTriangle size={16} /> Privacy & Data Sovereignty
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div>
            <span className="text-xs font-semibold text-text-primary block">Download All Tracked Data</span>
            <span className="text-[11px] text-text-muted">Export a full JSON archive containing expenses, budgets, bills, and goals.</span>
          </div>
          <button onClick={handleDownloadAllData} className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5 shrink-0">
            <Download size={14} /> Download JSON
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border-card/60">
          <div>
            <span className="text-xs font-semibold text-danger block">Permanently Delete Account</span>
            <span className="text-[11px] text-text-muted">Irreversibly wipe your user account and all financial records.</span>
          </div>
          <button onClick={() => setShowDeleteModal(true)} className="btn-primary bg-danger text-xs py-2 px-3 flex items-center gap-1.5 shrink-0">
            <Trash2 size={14} /> Delete Account
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card p-6 w-full max-w-sm border border-danger/40 space-y-4 text-center">
            <h3 className="font-heading font-bold text-base text-text-primary">Confirm Account Erasure</h3>
            <p className="text-xs text-text-muted">
              This action cannot be undone. All your expenses, budgets, bills, and records will be immediately erased.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setShowDeleteModal(false)} className="btn-secondary text-xs flex-1 py-2">
                Cancel
              </button>
              <button onClick={handleDeleteAccount} className="btn-primary bg-danger text-xs flex-1 py-2">
                Confirm Erasure
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
