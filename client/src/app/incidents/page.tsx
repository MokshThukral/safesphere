'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getIncidents } from '@/lib/api';
import { AlertTriangle, Flame, Car, Shield, Heart, Zap, Clock, MapPin, Users } from 'lucide-react';

const typeIcons: Record<string, any> = { fire: Flame, accident: Car, theft: Shield, medical: Heart, hazard: Zap, other: AlertTriangle };
const sevColors: Record<string, string> = { critical: 'bg-red-100 text-red-700', high: 'bg-orange-100 text-orange-700', medium: 'bg-yellow-100 text-yellow-700', low: 'bg-blue-100 text-blue-700' };
const statusColors: Record<string, string> = { active: 'bg-blue-100 dark:bg-white/5 text-blue-700 dark:text-blue-400', resolved: 'bg-emerald-100 text-emerald-700' };

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const params: string[] = [];
    if (filterType) params.push(`type=${filterType}`);
    if (filterStatus) params.push(`status=${filterStatus}`);
    setLoading(true);
    getIncidents(params.join('&')).then(setIncidents).catch(console.error).finally(() => setLoading(false));
  }, [filterType, filterStatus]);

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Incidents</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Track and manage neighbourhood incidents</p>
        </div>
        <Link href="/report" className="btn-danger">+ Report New</Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input w-auto">
          <option value="">All Types</option>
          {['fire', 'theft', 'accident', 'medical', 'hazard', 'other'].map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input w-auto">
          <option value="">All Status</option>
          {['active', 'resolved'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>
      ) : incidents.length === 0 ? (
        <p className="text-center py-20 text-gray-400">No incidents found.</p>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => {
            const Icon = typeIcons[inc.type] || AlertTriangle;
            return (
              <Link key={inc._id} href={`/incidents/${inc._id}`} className="card block hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${inc.severity === 'high' || inc.severity === 'critical' ? 'bg-red-50' : inc.severity === 'medium' ? 'bg-amber-50' : 'bg-blue-50'}`}>
                    <Icon className={`w-5 h-5 ${inc.severity === 'high' || inc.severity === 'critical' ? 'text-danger' : inc.severity === 'medium' ? 'text-warning' : 'text-info'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{inc.title}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">{inc.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-[11px] text-gray-400">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {inc.location?.address}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(inc.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`badge ${sevColors[inc.severity] || ''}`}>{inc.severity}</span>
                    <span className={`badge ${statusColors[inc.status] || ''}`}>{inc.status}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
