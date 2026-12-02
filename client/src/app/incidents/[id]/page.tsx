'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getIncident, addIncidentComment, resolveIncident, deleteIncident } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { navigateTo } from '@/lib/navigate';
import { ArrowLeft, MapPin, Clock, Users, AlertTriangle, Phone, Share2, Navigation, CheckCircle, Send, Lock, Trash2 } from 'lucide-react';

function shareIncident(title: string, url: string) {
  if (navigator.share) navigator.share({ title: `SafeSphere: ${title}`, url }).catch(() => {});
  else navigator.clipboard.writeText(url).then(() => alert('Link copied!')).catch(() => {});
}

export default function IncidentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useCurrentUser();
  const [inc, setInc] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);

  const load = () => { if (id) getIncident(id as string).then(setInc).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [id]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !inc) return;
    setSending(true);
    try {
      const updated = await addIncidentComment(inc._id, { message: comment, authorName: user?.name || 'User', authorId: user?._id });
      setInc(updated);
      setComment('');
    } catch (err) { console.error(err); }
    setSending(false);
  };

  const handleResolve = async () => {
    if (!inc || !confirm('Mark this incident as resolved?')) return;
    try {
      const updated = await resolveIncident(inc._id, user?.name || 'Admin');
      setInc(updated);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async () => {
    if (!inc || !confirm('Are you sure you want to delete this incident? This cannot be undone.')) return;
    try {
      await deleteIncident(inc._id);
      router.push('/incidents');
    } catch (err) { console.error(err); }
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>;
  if (!inc) return <p className="p-8 text-gray-500 dark:text-gray-400">Incident not found.</p>;

  const coords = inc.location?.coordinates;
  const isResolved = inc.status === 'resolved';
  const sevColors: Record<string, string> = { critical: 'bg-red-100 text-red-700', high: 'bg-orange-100 text-orange-700', medium: 'bg-yellow-100 text-yellow-700', low: 'bg-blue-100 text-blue-700' };
  const typeEmoji: Record<string, string> = { fire: '🔥', theft: '🔒', accident: '🚗', medical: '🏥', hazard: '⚠️', other: '📋' };

  return (
    <div className="p-6 lg:p-8">
      <Link href="/incidents" className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 mb-5"><ArrowLeft className="w-4 h-4" /> Back to Incidents</Link>

      {/* Header */}
      <div className="card mb-5">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-lg">{typeEmoji[inc.type] || '📋'}</span>
          <h1 className="text-xl font-bold">{inc.title}</h1>
          <span className={`badge ${isResolved ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
            {isResolved ? '✓ Resolved' : '● Active'}
          </span>
          <span className={`badge ${sevColors[inc.severity] || ''}`}>{inc.severity}</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-5 border-t border-gray-100 dark:border-white/5">
          <div className="flex items-center gap-2 text-sm"><MapPin className="w-4 h-4 text-gray-400" /><div><p className="text-[11px] text-gray-400">Location</p><p className="font-medium">{inc.location?.address}</p></div></div>
          <div className="flex items-center gap-2 text-sm"><Clock className="w-4 h-4 text-gray-400" /><div><p className="text-[11px] text-gray-400">Reported</p><p className="font-medium">{new Date(inc.createdAt).toLocaleString()}</p></div></div>
          <div className="flex items-center gap-2 text-sm"><Users className="w-4 h-4 text-gray-400" /><div><p className="text-[11px] text-gray-400">Reported by</p><p className="font-medium">{inc.reporterName}</p></div></div>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">{inc.description}</p>

        {/* Reporter Contact — prominently displayed if shared */}
        {inc.reporterPhone && (
          <div className="mt-4 p-3 bg-accent/5 dark:bg-accent/10 border border-accent/20 rounded-xl flex items-center gap-3">
            <Phone className="w-5 h-5 text-accent flex-shrink-0" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Reporter has shared their contact number</p>
              <a href={`tel:${inc.reporterPhone}`} className="text-sm font-semibold text-accent hover:underline">{inc.reporterPhone}</a>
            </div>
          </div>
        )}

        {isResolved && inc.resolvedAt && (
          <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Resolved by {inc.resolvedBy} on {new Date(inc.resolvedAt).toLocaleString()}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Comment Thread */}
        <div className="lg:col-span-2 card">
          <h2 className="font-semibold mb-4">Discussion ({(inc.comments || []).length})</h2>

          {/* Comments */}
          <div className="space-y-4 mb-5 max-h-[500px] overflow-y-auto">
            {(inc.comments || []).length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No comments yet. Be the first to share an update.</p>
            )}
            {(inc.comments || []).map((c: any, i: number) => {
              const isSystem = c.authorName === 'System';
              const isMe = c.authorId === user?._id;
              return (
                <div key={i} className={`flex gap-3 ${isSystem ? 'justify-center' : ''}`}>
                  {isSystem ? (
                    <div className="text-xs text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-white/5 px-3 py-1.5 rounded-full">
                      {c.message} · {new Date(c.timestamp).toLocaleTimeString()}
                    </div>
                  ) : (
                    <>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${isMe ? 'bg-accent/20 text-accent' : 'bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400'}`}>
                        {c.authorName?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold">{c.authorName}</span>
                          {isMe && <span className="text-[10px] text-accent">(you)</span>}
                          <span className="text-[11px] text-gray-400">{new Date(c.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{c.message}</p>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add Comment */}
          {!isResolved ? (
            <form onSubmit={handleComment} className="flex gap-2 pt-4 border-t border-gray-100 dark:border-white/5">
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-xs flex-shrink-0">
                {user?.name?.[0]?.toUpperCase() || '?'}
              </div>
              <input value={comment} onChange={(e) => setComment(e.target.value)} className="input flex-1 text-sm"
                placeholder="Add a comment or update..." disabled={sending} />
              <button type="submit" disabled={sending || !comment.trim()} className="btn-primary px-3 disabled:opacity-50">
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="pt-4 border-t border-gray-100 dark:border-white/5 text-center">
              <p className="text-xs text-gray-400 flex items-center justify-center gap-1"><Lock className="w-3 h-3" /> This incident is resolved. Comments are closed.</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Actions */}
          <div className="card">
            <h3 className="text-sm font-semibold mb-3">Actions</h3>
            <button onClick={() => coords && navigateTo(coords.lat, coords.lng)}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-sm text-blue-600 font-medium transition-colors">
              <Navigation className="w-4 h-4" /> Navigate to Location
            </button>
          </div>

          {/* Nearby Info */}
          {(inc.respondingServices || []).length > 0 && (
            <div className="card">
              <h3 className="text-sm font-semibold mb-3">Nearby Services</h3>
              {inc.respondingServices.map((s: string, i: number) => (
                <div key={i} className="flex items-center justify-between py-2 text-sm border-b border-gray-50 dark:border-white/5 last:border-0">
                  <span className="text-gray-600 dark:text-gray-400">{s}</span>
                  <button onClick={() => coords && navigateTo(coords.lat, coords.lng)} className="text-accent text-xs font-medium hover:underline flex items-center gap-1">
                    <Navigation className="w-3 h-3" /> Navigate
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Manage Incident — admin + reporter */}
          {(user?.isAdmin || user?._id === inc.reportedBy) && (
            <div className="card border-2 border-gray-200 dark:border-white/10">
              <h3 className="text-sm font-semibold mb-3">Manage Incident</h3>

              {!isResolved && (
                <button onClick={handleResolve} className="btn-success w-full flex items-center justify-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4" /> Mark as Resolved
                </button>
              )}

              <button onClick={handleDelete} className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
                <Trash2 className="w-4 h-4" /> Delete Incident
              </button>

              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-2 text-center">
                {user?.isAdmin ? 'You have admin access.' : 'You reported this incident.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
