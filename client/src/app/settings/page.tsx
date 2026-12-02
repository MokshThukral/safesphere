'use client';

import { useEffect, useState } from 'react';
import { updateProfile, changePassword } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useTheme } from '@/components/layout/ThemeProvider';
import { useLang } from '@/components/layout/LanguageProvider';
import { Shield, Moon, Sun, User, ChevronDown, ChevronUp, Check, Save, X, Eye, EyeOff } from 'lucide-react';

// ── Extracted outside the component so React doesn't remount on every render ──
function Section({ id, icon: Icon, label, desc, openId, onToggle, children }: {
  id: string; icon: any; label: string; desc: string; openId: string | null; onToggle: (id: string) => void; children: React.ReactNode;
}) {
  const isOpen = openId === id;
  return (
    <div className="card overflow-hidden">
      <button onClick={() => onToggle(id)} className="flex items-center gap-4 w-full text-left">
        <div className="w-10 h-10 bg-gray-50 dark:bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0"><Icon className="w-5 h-5 text-gray-500 dark:text-gray-400" /></div>
        <div className="flex-1"><p className="text-sm font-semibold">{label}</p><p className="text-xs text-gray-500 dark:text-gray-400">{desc}</p></div>
        {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {isOpen && <div className="mt-5 pt-5 border-t border-gray-100 dark:border-white/5">{children}</div>}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">{children}</label>;
}

export default function SettingsPage() {
  const { user, loading, refresh } = useCurrentUser();
  const { theme, setTheme } = useTheme();
  const { t } = useLang();
  const [open, setOpen] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const [profile, setProfile] = useState({ name: '', email: '', phone: '', address: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };
  const toggle = (key: string) => setOpen(open === key ? null : key);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name, email: user.email, phone: user.phone, address: user.address });
    }
  }, [user]);

  const saveProfile = async () => { if (!user) return; setSaving(true); try { await updateProfile(user._id, profile); await refresh(); showToast('Profile updated'); } catch (e: any) { showToast(e.message, 'error'); } setSaving(false); };
  const savePassword = async () => {
    if (!user) return;
    if (pwForm.newPassword !== pwForm.confirmPassword) { showToast('Passwords do not match', 'error'); return; }
    if (pwForm.newPassword.length < 6) { showToast('Min 6 characters', 'error'); return; }
    setSaving(true);
    try { await changePassword(user._id, { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword }); setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' }); showToast('Password changed'); } catch (e: any) { showToast(e.message, 'error'); }
    setSaving(false);
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>;

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-1">{t('set.title')}</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{t('set.subtitle')}</p>

      {toast && (
        <div className={`fixed top-4 right-4 z-[300] flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${toast.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {toast.type === 'success' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />} {toast.msg}
        </div>
      )}

      <div className="space-y-4">
        <Section id="profile" icon={User} label={t('set.profile')} desc={t('set.profileDesc')} openId={open} onToggle={toggle}>
          <div className="space-y-4">
            <div><Label>Full Name</Label><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="input" /></div>
            <div><Label>Email Address</Label><input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} type="email" className="input" /></div>
            <div><Label>Phone Number</Label><input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="input" /></div>
            <div><Label>Address</Label><input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className="input" /></div>
            <button onClick={saveProfile} disabled={saving} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" /> {saving ? 'Saving...' : t('set.save')}</button>
          </div>
        </Section>

        <Section id="security" icon={Shield} label={t('set.security')} desc={t('set.secDesc')} openId={open} onToggle={toggle}>
          <div className="space-y-4">
            <div><Label>Current Password</Label><div className="relative"><input type={showCurrent ? 'text' : 'password'} value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="input pr-10" /><button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-2.5 text-gray-400">{showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div>
            <div><Label>New Password</Label><div className="relative"><input type={showNew ? 'text' : 'password'} value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="input pr-10" placeholder="Min 6 chars" /><button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-2.5 text-gray-400">{showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div>
            <div><Label>Confirm Password</Label><input type="password" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} className="input" /></div>
            {pwForm.newPassword && pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword && <p className="text-xs text-red-500">Passwords do not match</p>}
            <button onClick={savePassword} disabled={saving || !pwForm.currentPassword || !pwForm.newPassword || pwForm.newPassword !== pwForm.confirmPassword} className="btn-primary flex items-center gap-2 disabled:opacity-50"><Shield className="w-4 h-4" /> {saving ? 'Changing...' : 'Change Password'}</button>
          </div>
        </Section>

        <Section id="appearance" icon={Moon} label={t('set.appearance')} desc={t('set.appDesc')} openId={open} onToggle={toggle}>
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">{t('set.theme')}</label>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setTheme('light')} className={`flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-medium transition-all ${theme === 'light' ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400'}`}><Sun className="w-5 h-5" /> {t('set.light')}</button>
              <button onClick={() => setTheme('dark')} className={`flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-medium transition-all ${theme === 'dark' ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400'}`}><Moon className="w-5 h-5" /> {t('set.dark')}</button>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}
