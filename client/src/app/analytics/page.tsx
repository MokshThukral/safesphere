'use client';

import { useEffect, useState } from 'react';
import { getStats } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { BarChart3, TrendingUp, AlertTriangle, CheckCircle, Zap, Lock } from 'lucide-react';

const PIE_COLORS: Record<string, string> = { fire: '#ef4444', theft: '#8b5cf6', accident: '#f59e0b', medical: '#ec4899', hazard: '#f97316', other: '#6b7280' };

export default function AnalyticsPage() {
  const { user } = useCurrentUser();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getStats().then(setStats).catch(console.error).finally(() => setLoading(false)); }, []);

  if (user && !user.isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-4"><Lock className="w-8 h-8 text-danger" /></div>
        <h2 className="text-xl font-bold mb-2">Access Restricted</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Analytics is only available to administrators.</p>
      </div>
    );
  }

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>;
  if (!stats) return <p className="p-8 text-gray-500 dark:text-gray-400">Could not load analytics.</p>;

  const cards = [
    { label: 'Total Incidents', value: stats.totalIncidents, icon: AlertTriangle, color: 'text-danger' },
    { label: 'Active', value: stats.activeIncidents, icon: Zap, color: 'text-blue-600' },
    { label: 'Resolved', value: stats.resolvedIncidents, icon: CheckCircle, color: 'text-emerald-600' },
  ];

  const pieData = Object.entries(stats.incidentsByType || {}).map(([name, value]) => ({ name, value: value as number }));

  // Line chart: incidents by date — use createdAt from recent incidents
  const dateMap: Record<string, number> = {};
  (stats.recentIncidents || []).forEach((inc: any) => {
    const date = new Date(inc.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    dateMap[date] = (dateMap[date] || 0) + 1;
  });
  // Also use monthly data as fallback
  Object.entries(stats.monthlyData || {}).forEach(([month, count]) => {
    const label = month; // "2026-12" format
    if (!dateMap[label]) dateMap[label] = count as number;
  });
  const lineData = Object.entries(dateMap).map(([date, count]) => ({ date, count }));

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Insights into neighbourhood safety patterns</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400"><BarChart3 className="w-4 h-4" /> Overview</div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="stat-card">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">{c.label}</p>
                <Icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <p className="text-2xl font-bold">{c.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line chart — Incidents over time (count vs date) */}
        <div className="card">
          <h2 className="font-semibold mb-4">Incidents Over Time</h2>
          {lineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} label={{ value: 'Count', angle: -90, position: 'insideLeft', style: { fontSize: 11 } }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} name="Incidents" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">No data available yet.</p>
          )}
        </div>

        {/* Pie chart — Incidents by Type */}
        <div className="card">
          <h2 className="font-semibold mb-4">Incidents by Type</h2>
          {pieData.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {pieData.map((entry) => <Cell key={entry.name} fill={PIE_COLORS[entry.name] || '#6b7280'} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 flex-1">
                {pieData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[entry.name] || '#6b7280' }} />
                    <span className="text-xs text-gray-600 dark:text-gray-400 capitalize flex-1">{entry.name}</span>
                    <span className="text-xs font-bold">{entry.value}</span>
                    <span className="text-[10px] text-gray-400">{Math.round((entry.value / (stats.totalIncidents || 1)) * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">No type data available yet.</p>
          )}
        </div>

        {/* Severity Breakdown */}
        <div className="card lg:col-span-2">
          <h2 className="font-semibold mb-4">Incidents by Severity</h2>
          <div className="grid grid-cols-4 gap-4">
            {Object.entries(stats.incidentsBySeverity || {}).map(([sev, count]) => {
              const sevColors: Record<string, string> = { low: '#3b82f6', medium: '#f59e0b', high: '#f97316', critical: '#ef4444' };
              const pct = Math.round(((count as number) / (stats.totalIncidents || 1)) * 100);
              return (
                <div key={sev} className="text-center">
                  <div className="relative w-16 h-16 mx-auto mb-2">
                    <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f0f0f0" strokeWidth="3" />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke={sevColors[sev] || '#6b7280'} strokeWidth="3" strokeDasharray={`${pct} ${100 - pct}`} strokeLinecap="round" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">{count as number}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{sev}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
