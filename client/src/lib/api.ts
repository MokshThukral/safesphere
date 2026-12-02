const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('safesphere_token');
}

async function f(url: string, opts?: RequestInit) {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${url}`, { headers, ...opts });
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || 'Request failed'); }
  if (res.status === 204) return null;
  return res.json();
}

// Auth
export const loginApi = (d: any) => f('/auth/login', { method: 'POST', body: JSON.stringify(d) });
export const signupApi = (d: any) => f('/auth/signup', { method: 'POST', body: JSON.stringify(d) });
export const getMe = () => f('/auth/me');

// Incidents
export const getIncidents = (q = '') => f(`/incidents${q ? `?${q}` : ''}`);
export const getIncident = (id: string) => f(`/incidents/${id}`);
export const createIncident = (d: any) => f('/incidents', { method: 'POST', body: JSON.stringify(d) });
export const addIncidentComment = (id: string, d: any) => f(`/incidents/${id}/comments`, { method: 'POST', body: JSON.stringify(d) });
export const resolveIncident = (id: string, resolvedBy: string) => f(`/incidents/${id}/resolve`, { method: 'PATCH', body: JSON.stringify({ resolvedBy }) });
export const deleteIncident = (id: string) => f(`/incidents/${id}`, { method: 'DELETE' });

// Users
export const getUsers = (q = '') => f(`/users${q ? `?${q}` : ''}`);
export const getUser = (id: string) => f(`/users/${id}`);
export const updateProfile = (id: string, d: any) => f(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(d) });
export const changePassword = (id: string, d: any) => f(`/users/${id}/password`, { method: 'PATCH', body: JSON.stringify(d) });
export const registerVolunteer = (id: string, skills: string[]) => f(`/users/${id}/volunteer`, { method: 'POST', body: JSON.stringify({ skills }) });
export const deregisterVolunteer = (id: string) => f(`/users/${id}/volunteer`, { method: 'DELETE' });

// Emergency
export const getEmergencyContacts = (type?: string) => f(`/emergency-contacts${type ? `?type=${type}` : ''}`);

// Community
export const getPosts = (cat?: string) => f(`/community${cat && cat !== 'all' ? `?category=${cat}` : ''}`);
export const createPost = (d: any) => f('/community', { method: 'POST', body: JSON.stringify(d) });
export const editPost = (id: string, d: any) => f(`/community/${id}`, { method: 'PATCH', body: JSON.stringify(d) });
export const deletePost = (id: string, d: any) => f(`/community/${id}`, { method: 'DELETE', body: JSON.stringify(d) });
export const addComment = (id: string, d: any) => f(`/community/${id}/comments`, { method: 'POST', body: JSON.stringify(d) });
export const editComment = (postId: string, commentId: string, d: any) => f(`/community/${postId}/comments/${commentId}`, { method: 'PATCH', body: JSON.stringify(d) });
export const deleteComment = (postId: string, commentId: string, d: any) => f(`/community/${postId}/comments/${commentId}`, { method: 'DELETE', body: JSON.stringify(d) });

// Admin
export const getStats = () => f('/admin/stats');
export const getAdminUsers = () => f('/admin/users');
export const toggleAdmin = (id: string) => f(`/admin/users/${id}/admin`, { method: 'PATCH' });
export const reviewIncident = (id: string, action: string) => f(`/admin/incidents/${id}/review`, { method: 'PATCH', body: JSON.stringify({ action }) });

// Notifications
export const getNotifications = (type?: string) => f(`/notifications${type ? `?type=${type}` : ''}`);
export const getUnreadNotifications = () => f('/notifications?unread=true');
export const markAllRead = () => f('/notifications/read-all', { method: 'PATCH' });
export const markNotifRead = (id: string) => f(`/notifications/${id}/read`, { method: 'PATCH' });

// Community (updated)
export const likePost = (id: string, userId: string) => f(`/community/${id}/like`, { method: 'POST', body: JSON.stringify({ userId }) });
