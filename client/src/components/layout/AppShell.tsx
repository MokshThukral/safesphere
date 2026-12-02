'use client';

import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/layout/AuthProvider';
import Sidebar from './Sidebar';
import AlertToast from './AlertToast';

const PUBLIC = ['/login', '/signup', '/'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const isPublic = PUBLIC.includes(pathname);

  // Public pages (login/signup) — no sidebar, full width
  if (isPublic || !user) {
    return <>{children}</>;
  }

  // Authenticated pages — sidebar + main
  return (
    <>
      <Sidebar />
      <AlertToast />
      <main className="ml-[250px] min-h-screen">{children}</main>
    </>
  );
}
