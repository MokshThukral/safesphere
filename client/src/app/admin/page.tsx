'use client';

import { useEffect, useState } from 'react';
import { getStats, getIncidents, resolveIncident } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import Link from 'next/link';
import { Shield, CheckCircle, MapPin, AlertTriangle, Users, Lock, ExternalLink } from 'lucide-react';

const TABS = ['active', 'resolved'] as const;
const sevColors: Record<string, string> = { critical: 'text-red-500', high: 'text-orange-500', medium: 'text-amber-500', low: 'text-blue-500' };
const typeEmoji: Record<string, string> = { fire: '🔥', theft: '🔒', accident: '🚗', medical: '🏥', hazard: '⚠️', other: '📋' };

export default function AdminPage() {
  const { user } = useCurrentUser();
  const [stats, setStats] = useState<any>(null);
  const [tab, setTab] = useState<string>('active');
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      getStats(),
      getIncidents(`status=${tab}`),
    ]).then(([s, incs]) => { setStats(s); setIncidents(incs); }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, [tab]);

  const handleResolve = async (id: string) => {
    if (!confirm('Mark this incident as resolved?')) return;
    await resolveIncident(id, user?.name || 'Admin');
    loadData();
  };

  if (user && !user.isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-4"><Lock className="w-8 h-8 text-danger" /></div>
        <h2 className="text-xl font-bold mb-2">Access Restricted</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">You need administrator privileges to access this page.</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <h1 className="text-2xl font-bold mb-1">Admin Panel</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Manage and resolve incident reports</p>

      {/* Quick Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Active', value: stats.activeIncidents, color: 'text-blue-600' },
            { label: 'Resolved', value: stats.resolvedIncidents, color: 'text-emerald-600' },
            { label: 'Total Users', value: stats.totalUsers, color: 'text-accent' },
            { label: 'Volunteers', value: stats.totalVolunteers, color: 'text-pink-600' },
          ].map((s) => (
            <div key={s.label} className="stat-card text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 dark:bg-white/5 rounded-xl p-1 w-fit">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-white dark:bg-[#1e2030] shadow-sm text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}>
            {t} {stats && <span className="text-[10px] opacity-60">({t === 'active' ? stats.activeIncidents : stats.resolvedIncidents})</span>}
          </button>
        ))}
      </div>

      {/* Incidents */}
      {loading ? (
        <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>
      ) : incidents.length === 0 ? (
        <p className="text-center text-gray-400 py-16">No {tab} incidents.</p>
      ) : (
        <div className="space-y-4">
          {incidents.map((inc: any) => (
            <div key={inc._id} className="card">
              <div className="flex items-start gap-3">
                <span className="text-xl mt-0.5">{typeEmoji[inc.type] || '📋'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold">{inc.title}</h3>
                    <span className={`badge ${inc.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                      {inc.status === 'resolved' ? '✓ Resolved' : '● Active'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" /> {inc.location?.address}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    By {inc.reporterName} · {new Date(inc.createdAt).toLocaleString()} · {inc.comments?.length || 0} comments
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">{inc.description}</p>

                  <div className="flex items-center gap-4 mt-3 text-xs">
                    <span className={`flex items-center gap-1 ${sevColors[inc.severity] || ''}`}>
                      <AlertTriangle className="w-3.5 h-3.5" /> <strong className="capitalize">{inc.severity}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-4">
                    <Link href={`/incidents/${inc._id}`} className="text-xs text-accent font-medium hover:underline flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" /> View Details & Comments
                    </Link>
                    {tab === 'active' && (
                      <button onClick={() => handleResolve(inc._id)} className="btn-success text-xs py-1.5 px-3 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Resolve
                      </button>
                    )}
                    {inc.resolvedAt && (
                      <span className="text-[11px] text-emerald-600">Resolved by {inc.resolvedBy} · {new Date(inc.resolvedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
