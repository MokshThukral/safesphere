'use client';

import { useEffect, useState } from 'react';
import { getUsers, registerVolunteer, deregisterVolunteer } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Heart, Award, Phone, MapPin, UserPlus, Check, X, Search, Settings, UserMinus, Pencil } from 'lucide-react';

const SKILLS = [
  { id: 'doctor', label: 'Doctor', emoji: '🩺' },
  { id: 'nurse', label: 'Nurse', emoji: '💉' },
  { id: 'firefighter', label: 'Firefighter', emoji: '🚒' },
  { id: 'first_aid', label: 'First Aid', emoji: '🩹' },
  { id: 'counselor', label: 'Counselor', emoji: '🧠' },
  { id: 'driver', label: 'Driver', emoji: '🚗' },
  { id: 'other', label: 'Other', emoji: '🤝' },
];

type ModalMode = 'register' | 'edit' | null;

export default function VolunteersPage() {
  const { user, refresh } = useCurrentUser();
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalMode>(null);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  const [toast, setToast] = useState('');

  const load = () => { setLoading(true); getUsers('volunteers=true').then(setVolunteers).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const openRegister = () => { setSelectedSkills([]); setModal('register'); };
  const openEdit = () => { setSelectedSkills(user?.volunteerSkills || []); setModal('edit'); };

  const handleSave = async () => {
    if (!user || selectedSkills.length === 0) return;
    setSaving(true);
    try {
      await registerVolunteer(user._id, selectedSkills);
      await refresh();
      setModal(null);
      load();
      showToast(modal === 'edit' ? 'Skills updated successfully' : 'You are now a volunteer!');
    } catch (err) { console.error(err); }
    setSaving(false);
  };

  const handleDeregister = async () => {
    if (!user) return;
    if (!confirm('Are you sure you want to deregister as a volunteer?')) return;
    setSaving(true);
    try {
      await deregisterVolunteer(user._id);
      await refresh();
      load();
      showToast('You have been deregistered as a volunteer');
    } catch (err) { console.error(err); }
    setSaving(false);
  };

  const toggleSkill = (s: string) => setSelectedSkills((p) => p.includes(s) ? p.filter((x) => x !== s) : [...p, s]);

  const filtered = volunteers.filter((v) => {
    if (search && !v.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterSkill && !(v.volunteerSkills || []).includes(filterSkill)) return false;
    return true;
  });

  return (
    <div className="p-6 lg:p-8">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[300] flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium bg-green-50 text-green-700 border border-green-200">
          <Check className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Volunteers</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Community members ready to help during emergencies</p>
        </div>
        {!user?.isVolunteer ? (
          <button onClick={openRegister} className="btn-primary flex items-center gap-2">
            <UserPlus className="w-4 h-4" /> Become a Volunteer
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button onClick={openEdit} className="btn-ghost flex items-center gap-1.5 text-xs border border-gray-200 dark:border-white/10">
              <Pencil className="w-3.5 h-3.5" /> Edit Skills
            </button>
            <button onClick={handleDeregister} disabled={saving} className="btn-ghost flex items-center gap-1.5 text-xs text-red-500 border border-red-200 hover:bg-red-50 disabled:opacity-50">
              <UserMinus className="w-3.5 h-3.5" /> Deregister
            </button>
          </div>
        )}
      </div>

      {/* Your volunteer card (if registered) */}
      {user?.isVolunteer && (
        <div className="card border-2 border-accent/20 bg-accent/5 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-sm font-semibold">Your Volunteer Profile</p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">{user.email}</p>
            </div>
            <span className="ml-auto badge bg-green-100 text-green-700">Active</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(user.volunteerSkills || []).map((s: string) => {
              const skill = SKILLS.find((sk) => sk.id === s);
              return (
                <span key={s} className="badge bg-accent/10 text-accent text-xs px-2.5 py-1">
                  {skill?.emoji} {skill?.label || s.replace('_', ' ')}
                </span>
              );
            })}
            {(user.volunteerSkills || []).length === 0 && <span className="text-xs text-gray-400">No skills added yet — click Edit Skills</span>}
          </div>
        </div>
      )}

      {/* Modal — Register or Edit */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200]" onClick={() => setModal(null)}>
          <div className="bg-white dark:bg-[#1e2030] rounded-2xl p-6 w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">{modal === 'edit' ? 'Update Your Skills' : 'Register as Volunteer'}</h2>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              {modal === 'edit' ? 'Add or remove skills from your volunteer profile:' : 'Select the skills you can offer during emergencies:'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {SKILLS.map((s) => {
                const active = selectedSkills.includes(s.id);
                return (
                  <button key={s.id} type="button" onClick={() => toggleSkill(s.id)}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${active ? 'border-accent bg-accent/5 ring-2 ring-accent/20' : 'border-gray-100 dark:border-white/5 hover:border-gray-200 dark:border-white/10'}`}>
                    <span className="text-2xl block mb-1">{s.emoji}</span>
                    <span className="text-xs font-medium">{s.label}</span>
                    {active && <Check className="w-4 h-4 text-accent mx-auto mt-1" />}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-3">
              <button onClick={handleSave} disabled={saving || selectedSkills.length === 0} className="btn-primary disabled:opacity-50">
                {saving ? 'Saving...' : modal === 'edit' ? 'Update Skills' : 'Register'}
              </button>
              <button onClick={() => setModal(null)} className="btn-ghost">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Search + Filter */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search volunteers..." />
        </div>
        <select value={filterSkill} onChange={(e) => setFilterSkill(e.target.value)} className="input w-auto">
          <option value="">All Skills</option>
          {SKILLS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      {/* Volunteer Cards */}
      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-gray-400 py-16">No volunteers found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((v) => (
            <div key={v._id} className={`card ${v._id === user?._id ? 'ring-2 ring-accent/20' : ''}`}>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 bg-pink-50 rounded-full flex items-center justify-center">
                  <Heart className="w-5 h-5 text-pink-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold truncate">{v.name} {v._id === user?._id && <span className="text-accent text-[10px]">(You)</span>}</h3>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">{v.email}</p>
                </div>
              </div>
              {v.volunteerSkills?.length > 0 && (
                <div className="mt-3">
                  <div className="flex items-center gap-1 mb-1.5">
                    <Award className="w-3 h-3 text-gray-400" />
                    <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">Skills</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {v.volunteerSkills.map((s: string) => {
                      const skill = SKILLS.find((sk) => sk.id === s);
                      return <span key={s} className="badge bg-accent/10 text-accent capitalize text-[10px]">{skill?.emoji || ''} {skill?.label || s.replace('_', ' ')}</span>;
                    })}
                  </div>
                </div>
              )}
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-white/5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                  <Phone className="w-3 h-3 text-gray-400" />
                  <a href={`tel:${v.phone}`} className="text-accent hover:underline">{v.phone}</a>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                  <MapPin className="w-3 h-3 text-gray-400" /> {v.address}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
