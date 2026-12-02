'use client';

import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { getIncidents } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { Search, Flame, Shield, Car, Heart, AlertTriangle, Zap } from 'lucide-react';

const MapView = dynamic(() => import('@/components/map/IncidentMap'), { ssr: false });

const TYPE_FILTERS = [
  { id: '', label: 'All', icon: AlertTriangle },
  { id: 'fire', label: 'Fire', icon: Flame },
  { id: 'theft', label: 'Theft', icon: Shield },
  { id: 'accident', label: 'Accident', icon: Car },
  { id: 'medical', label: 'Medical', icon: Heart },
  { id: 'hazard', label: 'Hazard', icon: Zap },
];

export default function MapPage() {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const load = useCallback(() => {
    getIncidents(filter ? `type=${filter}` : '').then((data) => {
      setIncidents(data);
      setLastUpdated(new Date());
    }).catch(console.error).finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => { setLoading(true); load(); }, [load]);

  // Live refresh via Socket.IO
  useEffect(() => {
    const s = getSocket();
    const handler = () => { load(); };
    s.on('incident-alert', handler);
    s.on('incident-status-update', handler);
    return () => { s.off('incident-alert', handler); s.off('incident-status-update', handler); };
  }, [load]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const iv = setInterval(load, 30000);
    return () => clearInterval(iv);
  }, [load]);

  // Client-side search filter on address
  const displayed = search
    ? incidents.filter((i) => i.location?.address?.toLowerCase().includes(search.toLowerCase()) || i.title?.toLowerCase().includes(search.toLowerCase()))
    : incidents;

  const typeCounts: Record<string, number> = {};
  displayed.forEach((i) => { typeCounts[i.type] = (typeCounts[i.type] || 0) + 1; });

  return (
    <div className="h-screen flex flex-col">
      <div className="p-4 bg-white dark:bg-[#1e2030] border-b border-gray-100 dark:border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10 py-2" placeholder="Search by location or title..." />
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {TYPE_FILTERS.map((t) => {
            const Icon = t.icon;
            const active = filter === t.id;
            return (
              <button key={t.id} onClick={() => setFilter(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${active ? 'bg-accent text-white' : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/15 dark:bg-white/10'}`}>
                <Icon className="w-3.5 h-3.5" />{t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 relative">
        {loading ? (
          <div className="flex items-center justify-center h-full bg-gray-100 dark:bg-white/5"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>
        ) : (
          <MapView incidents={displayed} />
        )}

        <div className="absolute top-4 right-4 bg-white dark:bg-[#1e2030]/90 backdrop-blur rounded-xl shadow-lg p-3 space-y-1.5 min-w-[140px]">
          {Object.entries(typeCounts).map(([type, count]) => (
            <div key={type} className="flex items-center justify-between text-xs">
              <span className="capitalize text-gray-600 dark:text-gray-400">{type}</span>
              <span className="font-bold text-gray-900 dark:text-gray-100">{count}</span>
            </div>
          ))}
          {Object.keys(typeCounts).length === 0 && <p className="text-xs text-gray-400">No incidents</p>}
        </div>

        <div className="absolute bottom-4 left-4 bg-white dark:bg-[#1e2030]/90 backdrop-blur rounded-xl shadow-lg px-3 py-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Live · Updated {lastUpdated.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
