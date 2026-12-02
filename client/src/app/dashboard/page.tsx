'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getStats } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useLang } from '@/components/layout/LanguageProvider';
import { AlertTriangle, CheckCircle, Users, Heart, TrendingUp, Shield, Flame, Car, Zap } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useCurrentUser();
  const { t } = useLang();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getStats().then(setStats).catch(console.error).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>;
  if (!stats) return <p className="p-8 text-gray-500 dark:text-gray-400">Could not load dashboard.</p>;

  const cards = [
    { label: 'Total Incidents', value: stats.totalIncidents, icon: AlertTriangle, color: 'text-danger', bg: 'bg-red-50' },
    { label: 'Active', value: stats.activeIncidents, icon: Zap, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Resolved', value: stats.resolvedIncidents, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  const typeIcons: Record<string, any> = { fire: Flame, accident: Car, theft: Shield, medical: Heart, hazard: Zap };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('dash.greeting')}, {user?.name?.split(' ')[0] || 'Resident'}! 👋</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{t('dash.subtitle')}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{c.label}</p>
                  <p className="text-2xl font-bold mt-1">{c.value}</p>
                </div>
                <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${c.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Incidents */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">Recent Incidents</h2>
            <Link href="/incidents" className="text-xs text-accent font-medium hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {(stats.recentIncidents || []).map((inc: any) => {
              const Icon = typeIcons[inc.type] || AlertTriangle;
              const severityColors: Record<string, string> = { critical: 'bg-red-100 text-red-700', high: 'bg-orange-100 text-orange-700', medium: 'bg-yellow-100 text-yellow-700', low: 'bg-blue-100 text-blue-700' };
              return (
                <Link key={inc._id} href={`/incidents/${inc._id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 dark:bg-[#13151f] transition-colors">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${inc.severity === 'high' || inc.severity === 'critical' ? 'bg-red-50' : inc.severity === 'medium' ? 'bg-amber-50' : 'bg-blue-50'}`}>
                    <Icon className={`w-5 h-5 ${inc.severity === 'high' || inc.severity === 'critical' ? 'text-danger' : inc.severity === 'medium' ? 'text-warning' : 'text-info'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{inc.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{inc.location?.address}</p>
                  </div>
                  <span className={`badge ${severityColors[inc.severity] || 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400'}`}>{inc.severity}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Safety Tips */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Safety Tips</h2>
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">Stay alert. Stay safe.<br />Report incidents and keep your neighbourhood informed.</p>
          </div>
          <Link href="/report" className="btn-danger w-full text-center block mt-4">Report Incident</Link>
        </div>
      </div>
    </div>
  );
}
