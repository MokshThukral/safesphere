'use client';

import { useEffect, useState } from 'react';
import { getNotifications, getUnreadNotifications, markAllRead, markNotifRead } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Bell, AlertTriangle, Info, CheckCircle } from 'lucide-react';

const TABS = [
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' },
] as const;

export default function NotificationsPage() {
  const router = useRouter();
  const [notifs, setNotifs] = useState<any[]>([]);
  const [tab, setTab] = useState<string>('unread');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const fetcher = tab === 'unread' ? getUnreadNotifications() : getNotifications();
    fetcher.then((data: any[]) => {
      if (tab === 'read') setNotifs(data.filter((n: any) => n.isRead));
      else setNotifs(data);
    }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [tab]);

  const handleMarkAll = async () => { await markAllRead(); load(); };

  const handleClick = async (n: any) => {
    // Mark as read first
    if (!n.isRead) {
      await markNotifRead(n._id).catch(() => {});
    }
    // Navigate to incident if linked
    if (n.incidentId) {
      router.push(`/incidents/${n.incidentId}`);
    }
  };

  const sevIcons: Record<string, any> = { critical: AlertTriangle, high: AlertTriangle, medium: Info, low: CheckCircle };
  const sevColors: Record<string, string> = { critical: 'text-red-500 bg-red-50', high: 'text-orange-500 bg-orange-50', medium: 'text-yellow-500 bg-yellow-50', low: 'text-blue-500 bg-blue-50' };

  const unreadCount = notifs.filter((n) => !n.isRead).length;

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Stay updated on what&apos;s happening nearby</p>
        </div>
        <button onClick={handleMarkAll} className="text-sm text-accent font-medium hover:underline">Mark all as read</button>
      </div>

      <div className="flex gap-1 mb-6 bg-gray-100 dark:bg-white/5 rounded-xl p-1 w-fit">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-white dark:bg-[#1e2030] shadow-sm text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'}`}>
            {t.label}
            {t.id === 'unread' && tab === 'unread' && unreadCount > 0 && <span className="ml-1.5 badge bg-danger text-white text-[10px]">{unreadCount}</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>
      ) : notifs.length === 0 ? (
        <div className="text-center py-16">
          <Bell className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">{tab === 'unread' ? 'All caught up! No unread notifications.' : 'No read notifications yet.'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifs.map((n) => {
            const Icon = sevIcons[n.severity] || Bell;
            return (
              <button key={n._id} onClick={() => handleClick(n)}
                className={`flex items-start gap-3 p-4 rounded-xl border transition-colors hover:shadow-sm w-full text-left ${n.isRead ? 'bg-white dark:bg-[#1e2030] border-gray-100 dark:border-white/5' : 'bg-accent/5 border-accent/10'}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${sevColors[n.severity] || 'text-gray-400 bg-gray-50 dark:bg-[#13151f]'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{n.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{n.message}</p>
                  <p className="text-[11px] text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                {!n.isRead && <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
