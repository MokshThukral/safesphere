'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getMe } from '@/lib/api';

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  isAdmin: boolean;
  isVolunteer: boolean;
  volunteerSkills?: string[];
  location?: { lat: number; lng: number };
}

interface AuthCtx {
  user: AuthUser | null;
  loading: boolean;
  login: (token: string, user: any) => void;
  logout: () => void;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthCtx>({ user: null, loading: true, login: () => {}, logout: () => {}, refresh: async () => {} });

export function useAuth() {
  return useContext(Ctx);
}

const PUBLIC = ['/login', '/signup', '/'];

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  const fetchUser = async () => {
    const token = localStorage.getItem('safesphere_token');
    if (!token) { setUser(null); setLoading(false); return; }
    try {
      const me = await getMe();
      setUser(me);
    } catch {
      localStorage.removeItem('safesphere_token');
      setUser(null);
    }
    setLoading(false);
  };

  useEffect(() => { fetchUser(); }, []);

  // Redirect logic
  useEffect(() => {
    if (loading) return;
    const isPublic = PUBLIC.includes(pathname);
    if (!user && !isPublic) router.replace('/login');
    if (user && isPublic && pathname !== '/') router.replace('/dashboard');
  }, [user, loading, pathname, router]);

  const login = (token: string, userData: any) => {
    localStorage.setItem('safesphere_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('safesphere_token');
    setUser(null);
    router.replace('/login');
  };

  const refresh = async () => {
    await fetchUser();
  };

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-[#13151f]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent mx-auto mb-4" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading SafeSphere...</p>
        </div>
      </div>
    );
  }

  return <Ctx.Provider value={{ user, loading, login, logout, refresh }}>{children}</Ctx.Provider>;
}
