'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Map, AlertTriangle, Bell, Phone, BarChart3, MessageSquare, Shield, Settings, LogOut, Heart } from 'lucide-react';
import { useCurrentUser, initials } from '@/hooks/useCurrentUser';
import { useAuth } from '@/components/layout/AuthProvider';
import { useLang } from '@/components/layout/LanguageProvider';
import { getNotifications } from '@/lib/api';

const nav = [
  { href: '/dashboard', tKey: 'nav.dashboard', icon: LayoutDashboard },
  { href: '/map', tKey: 'nav.liveMap', icon: Map },
  { href: '/report', tKey: 'nav.reportIncident', icon: AlertTriangle },
  { href: '/incidents', tKey: 'nav.incidents', icon: AlertTriangle },
  { href: '/notifications', tKey: 'nav.notifications', icon: Bell },
  { href: '/emergency', tKey: 'nav.emergency', icon: Phone },
  { href: '/volunteers', tKey: 'nav.volunteers', icon: Heart },
  { href: '/analytics', tKey: 'nav.analytics', icon: BarChart3, adminOnly: true },
  { href: '/community', tKey: 'nav.community', icon: MessageSquare },
  { href: '/admin', tKey: 'nav.admin', icon: Shield, adminOnly: true },
  { href: '/settings', tKey: 'nav.settings', icon: Settings },
] as const;

export default function Sidebar() {
  const path = usePathname();
  const { user } = useCurrentUser();
  const { logout } = useAuth();
  const { t } = useLang();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    getNotifications().then((n: any[]) => setUnreadCount(n.filter((x: any) => !x.isRead).length)).catch(() => {});
  }, [path]);

  const displayName = user?.name || 'Resident';
  const role = user?.isAdmin ? 'Admin' : user?.isVolunteer ? 'Volunteer' : 'Resident';

  return (
    <aside className="fixed left-0 top-0 h-screen w-[250px] bg-navy-900 flex flex-col z-50 border-r border-white/5">
      <div className="px-5 py-6 flex items-center gap-3">
        <div className="w-9 h-9 bg-accent rounded-xl flex items-center justify-center">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg leading-tight">{t('nav.appName')}</h1>
          <p className="text-gray-500 text-[10px] tracking-wider uppercase">{t('nav.appTag')}</p>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-0.5 mt-2 overflow-y-auto">
        {nav.map((item) => {
          if ('adminOnly' in item && item.adminOnly && !user?.isAdmin) return null;
          const active = path === item.href || (item.href !== '/dashboard' && path.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all ${active ? 'bg-accent text-white font-semibold shadow-lg shadow-accent/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
              <Icon className="w-[18px] h-[18px] flex-shrink-0" />
              <span>{t(item.tKey)}</span>
              {item.tKey === 'nav.notifications' && unreadCount > 0 && (
                <span className="ml-auto w-5 h-5 bg-danger rounded-full text-[10px] font-bold flex items-center justify-center text-white">{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-sm">{initials(displayName)}</div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{displayName}</p>
            <p className="text-gray-500 text-[11px]">{role}</p>
          </div>
          <button onClick={logout} className="text-gray-500 hover:text-red-400 transition-colors" title={t('nav.logout')}>
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
