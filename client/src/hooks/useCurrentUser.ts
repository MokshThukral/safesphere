'use client';

import { useAuth, AuthUser } from '@/components/layout/AuthProvider';

export type CurrentUser = AuthUser;

export function useCurrentUser() {
  const { user, loading, refresh } = useAuth();
  return { user, loading, refresh };
}

export function initials(name?: string): string {
  if (!name) return '?';
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
}
