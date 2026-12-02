'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createIncident } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import LocationSearch from '@/components/ui/LocationSearch';
import { Flame, Shield, Car, Heart, AlertTriangle, HelpCircle, Loader2, MapPin, Zap, FileText } from 'lucide-react';

const TYPES = [
  { id: 'fire', label: 'Fire', icon: Flame, color: 'text-red-500 bg-red-50 border-red-200', quickColor: 'bg-red-500 hover:bg-red-600' },
  { id: 'theft', label: 'Theft', icon: Shield, color: 'text-purple-500 bg-purple-50 border-purple-200', quickColor: 'bg-purple-500 hover:bg-purple-600' },
  { id: 'accident', label: 'Accident', icon: Car, color: 'text-orange-500 bg-orange-50 border-orange-200', quickColor: 'bg-orange-500 hover:bg-orange-600' },
  { id: 'medical', label: 'Medical', icon: Heart, color: 'text-pink-500 bg-pink-50 border-pink-200', quickColor: 'bg-pink-500 hover:bg-pink-600' },
  { id: 'hazard', label: 'Hazard', icon: AlertTriangle, color: 'text-amber-500 bg-amber-50 border-amber-200', quickColor: 'bg-amber-500 hover:bg-amber-600' },
  { id: 'other', label: 'Other', icon: HelpCircle, color: 'text-gray-500 bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10', quickColor: 'bg-gray-500 hover:bg-gray-600' },
];

const SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;

export default function ReportPage() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const [mode, setMode] = useState<'quick' | 'detailed'>('quick');

  // Quick alert state
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [quickLocating, setQuickLocating] = useState(false);

  // Detailed form state
  const [form, setForm] = useState({ type: '', severity: 'medium', title: '', description: '', address: '', lat: '', lng: '', sharePhone: false });
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');

  // Quick alert — one tap
  const handleQuickAlert = async (type: string) => {
    setQuickSubmitting(true);
    setQuickLocating(true);

    let location: any = { address: 'Location not available', coordinates: { lat: 0, lng: 0 } };

    // Try to get GPS
    if (navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 5000 });
        });
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let address = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
          const d = await r.json();
          if (d.display_name) address = d.display_name.split(',').slice(0, 3).join(',').trim();
        } catch { /* use coord string */ }
        location = { address, coordinates: { lat, lng } };
      } catch { /* GPS failed — submit without location */ }
    }

    setQuickLocating(false);

    try {
      await createIncident({
        type,
        location,
        reportedBy: user?._id,
        reporterName: user?.name || 'Resident',
        isQuickAlert: true,
      });
      router.push('/incidents');
    } catch (err) { console.error(err); }
    setQuickSubmitting(false);
  };

  // Detailed form — geolocation
  const useMyLocation = () => {
    if (!navigator.geolocation) { setLocError('Geolocation not supported'); return; }
    setLocating(true); setLocError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        let address = `${lat}, ${lng}`;
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
          const d = await r.json();
          if (d.display_name) address = d.display_name.split(',').slice(0, 3).join(',').trim();
        } catch { /* use coords */ }
        setForm((f) => ({ ...f, lat, lng, address }));
        setLocating(false);
      },
      (err) => { setLocError(err.code === 1 ? 'Location permission denied' : 'Could not get location'); setLocating(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleLocationSelect = (address: string, lat: string, lng: string) => setForm((f) => ({ ...f, address, lat, lng }));

  const handleDetailedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.type) return;
    setSubmitting(true);
    try {
      await createIncident({
        title: form.title || undefined,
        description: form.description || undefined,
        type: form.type,
        severity: form.severity || undefined,
        location: form.address ? { address: form.address, coordinates: { lat: parseFloat(form.lat) || 0, lng: parseFloat(form.lng) || 0 } } : undefined,
        reportedBy: user?._id,
        reporterName: user?.name || 'Resident',
        reporterPhone: form.sharePhone ? user?.phone : undefined,
      });
      router.push('/incidents');
    } catch (err) { console.error(err); }
    setSubmitting(false);
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-1">Report Incident</h1>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Help keep your neighbourhood safe.</p>

      {/* Mode Toggle */}
      <div className="flex gap-1 mb-6 bg-gray-100 dark:bg-white/5 rounded-xl p-1">
        <button onClick={() => setMode('quick')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === 'quick' ? 'bg-white dark:bg-[#1e2030] shadow-sm text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}>
          <Zap className="w-4 h-4" /> Quick Alert
        </button>
        <button onClick={() => setMode('detailed')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === 'detailed' ? 'bg-white dark:bg-[#1e2030] shadow-sm text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}>
          <FileText className="w-4 h-4" /> Detailed Report
        </button>
      </div>

      {/* ════════ QUICK ALERT MODE ════════ */}
      {mode === 'quick' && (
        <div>
          <div className="card mb-5 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
            <p className="text-sm text-amber-800 dark:text-amber-400 font-medium">⚡ One tap to alert your neighbourhood</p>
            <p className="text-xs text-amber-700 dark:text-amber-400/70 mt-1">Pick the incident type below. Your GPS location is captured automatically. Title, severity and description are auto-generated.</p>
          </div>

          {quickSubmitting && (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="w-8 h-8 text-accent animate-spin" />
              <p className="text-sm text-gray-500 dark:text-gray-400">{quickLocating ? 'Getting your location...' : 'Sending alert...'}</p>
            </div>
          )}

          {!quickSubmitting && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {TYPES.map((t) => {
                const Icon = t.icon;
                return (
                  <button key={t.id} onClick={() => handleQuickAlert(t.id)}
                    className={`${t.quickColor} text-white rounded-2xl p-6 flex flex-col items-center gap-3 transition-all active:scale-95 shadow-lg hover:shadow-xl`}>
                    <Icon className="w-10 h-10" />
                    <span className="text-sm font-bold">{t.label}</span>
                    <span className="text-[10px] opacity-80">Tap to alert</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ════════ DETAILED REPORT MODE ════════ */}
      {mode === 'detailed' && (
        <form onSubmit={handleDetailedSubmit} className="space-y-6">
          {/* Incident Type — required */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Incident Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {TYPES.map((t) => {
                const Icon = t.icon;
                const selected = form.type === t.id;
                return (
                  <button key={t.id} type="button" onClick={() => setForm({ ...form, type: t.id })}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${selected ? `${t.color} border-current ring-2 ring-current/20` : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20 bg-white dark:bg-[#1e2030]'}`}>
                    <Icon className={`w-6 h-6 ${selected ? '' : 'text-gray-400'}`} />
                    <span className={`text-xs font-medium ${selected ? '' : 'text-gray-500 dark:text-gray-400'}`}>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location — optional */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Location <span className="text-xs font-normal text-gray-400">(optional)</span></label>
            <LocationSearch value={form.address} onChange={handleLocationSelect} placeholder="Search for a place, address, or landmark..." />
            <div className="flex items-center gap-3 mt-2">
              <button type="button" onClick={useMyLocation} disabled={locating}
                className="text-xs text-accent font-medium hover:underline disabled:opacity-50 flex items-center gap-1">
                {locating ? <><Loader2 className="w-3 h-3 animate-spin" /> Getting location...</> : <><MapPin className="w-3 h-3" /> Use my current location</>}
              </button>
              {form.lat && form.lng && <span className="text-[11px] text-gray-400">📍 {parseFloat(form.lat).toFixed(4)}, {parseFloat(form.lng).toFixed(4)}</span>}
            </div>
            {locError && <p className="text-xs text-red-500 mt-1">{locError}</p>}
          </div>

          {/* Title — optional */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Title <span className="text-xs font-normal text-gray-400">(optional)</span></label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" placeholder="e.g. Fire on 3rd floor" />
          </div>

          {/* Description — optional */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Description <span className="text-xs font-normal text-gray-400">(optional)</span></label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value.slice(0, 500) })} rows={3} className="input resize-none" placeholder="Describe what you observed..." />
            {form.description && <p className="text-xs text-gray-400 text-right mt-1">{form.description.length}/500</p>}
          </div>

          {/* Severity — optional, defaults to medium */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Severity <span className="text-xs font-normal text-gray-400">(optional)</span></label>
            <div className="flex gap-2">
              {SEVERITIES.map((s) => {
                const colors: Record<string, string> = { low: 'bg-blue-500', medium: 'bg-yellow-500', high: 'bg-orange-500', critical: 'bg-red-500' };
                return (
                  <button key={s} type="button" onClick={() => setForm({ ...form, severity: s })}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all capitalize ${form.severity === s ? `${colors[s]} text-white shadow-lg` : 'bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10'}`}>
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Share phone toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <div className={`w-10 h-6 rounded-full transition-colors relative ${form.sharePhone ? 'bg-accent' : 'bg-gray-200 dark:bg-gray-700'}`} onClick={() => setForm({ ...form, sharePhone: !form.sharePhone })}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.sharePhone ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </div>
            <div>
              <span className="text-sm text-gray-600 dark:text-gray-400">Share my contact number</span>
              {form.sharePhone && user?.phone && <p className="text-[11px] text-gray-400">Your number ({user.phone}) will be visible on the incident</p>}
            </div>
          </label>

          <button type="submit" disabled={submitting || !form.type} className="btn-danger w-full py-3 text-base disabled:opacity-50">
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      )}
    </div>
  );
}
