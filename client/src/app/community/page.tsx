'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getPosts, createPost, likePost, addComment, editPost, deletePost, editComment, deleteComment, getIncidents } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Heart, MessageCircle, Send, Plus, X, LinkIcon, ExternalLink, Pencil, Trash2, MoreVertical, Check } from 'lucide-react';

const typeEmoji: Record<string, string> = { fire: '🔥', theft: '🔒', accident: '🚗', medical: '🏥', hazard: '⚠️', other: '📋' };

export default function CommunityPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [content, setContent] = useState('');
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [showComments, setShowComments] = useState<Record<string, boolean>>({});
  const { user } = useCurrentUser();

  const [activeIncidents, setActiveIncidents] = useState<any[]>([]);
  const [linkedIncidentId, setLinkedIncidentId] = useState('');
  const [showIncidentPicker, setShowIncidentPicker] = useState(false);

  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editPostContent, setEditPostContent] = useState('');
  const [editingCommentKey, setEditingCommentKey] = useState<string | null>(null);
  const [editCommentContent, setEditCommentContent] = useState('');
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const load = () => { setLoading(true); getPosts().then(setPosts).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);
  useEffect(() => { if (showForm) getIncidents('status=active').then(setActiveIncidents).catch(() => {}); }, [showForm]);

  const canEdit = (authorId: string) => user && (user._id === authorId || user.isAdmin);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    await createPost({ authorId: user?._id, authorName: user?.name || 'Resident', content, incidentId: linkedIncidentId || undefined });
    setContent(''); setLinkedIncidentId(''); setShowForm(false); load();
  };
  const handleEditPost = async (postId: string) => { if (!editPostContent.trim()) return; await editPost(postId, { content: editPostContent, userId: user?._id, isAdmin: user?.isAdmin }); setEditingPostId(null); setEditPostContent(''); load(); };
  const handleDeletePost = async (postId: string) => { if (!confirm('Delete this post?')) return; await deletePost(postId, { userId: user?._id, isAdmin: user?.isAdmin }); load(); };
  const handleLike = async (postId: string) => { if (!user) return; await likePost(postId, user._id); load(); };
  const isLiked = (p: any): boolean => user ? (p.likedBy || []).includes(user._id) : false;
  const handleComment = async (id: string) => { const text = commentText[id]; if (!text?.trim()) return; await addComment(id, { authorId: user?._id, authorName: user?.name || 'User', content: text }); setCommentText({ ...commentText, [id]: '' }); load(); };
  const handleEditComment = async (postId: string, commentId: string) => { if (!editCommentContent.trim()) return; await editComment(postId, commentId, { content: editCommentContent, userId: user?._id, isAdmin: user?.isAdmin }); setEditingCommentKey(null); setEditCommentContent(''); load(); };
  const handleDeleteComment = async (postId: string, commentId: string) => { if (!confirm('Delete this comment?')) return; await deleteComment(postId, commentId, { userId: user?._id, isAdmin: user?.isAdmin }); load(); };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Community Feed</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Stay connected with your neighbourhood</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Create Post</button>
      </div>

      {/* New Post Form */}
      {showForm && (
        <div className="card mb-5">
          <div className="flex justify-between mb-3"><h3 className="font-semibold text-sm">New Post</h3><button onClick={() => { setShowForm(false); setLinkedIncidentId(''); }}><X className="w-4 h-4 text-gray-400" /></button></div>
          <form onSubmit={handlePost}>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={3} className="input mb-3 resize-none" placeholder="Share an update, tip, or discussion..." required />
            {linkedIncidentId ? (
              <div className="flex items-center gap-2 mb-3 p-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                <LinkIcon className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                <span className="text-xs text-red-700 dark:text-red-400 flex-1 truncate">Linked: {activeIncidents.find((i) => i._id === linkedIncidentId)?.title}</span>
                <button type="button" onClick={() => setLinkedIncidentId('')}><X className="w-3.5 h-3.5 text-red-400" /></button>
              </div>
            ) : (
              <div className="mb-3">
                {!showIncidentPicker ? (
                  <button type="button" onClick={() => setShowIncidentPicker(true)} className="text-xs text-accent font-medium hover:underline flex items-center gap-1"><LinkIcon className="w-3 h-3" /> Link to an incident</button>
                ) : (
                  <div className="border border-gray-200 dark:border-white/10 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2"><p className="text-xs font-semibold text-gray-600 dark:text-gray-400">Active incidents:</p><button type="button" onClick={() => setShowIncidentPicker(false)}><X className="w-3.5 h-3.5 text-gray-400" /></button></div>
                    <div className="max-h-36 overflow-y-auto space-y-1">
                      {activeIncidents.map((inc) => (
                        <button key={inc._id} type="button" onClick={() => { setLinkedIncidentId(inc._id); setShowIncidentPicker(false); }}
                          className="flex items-center gap-2 w-full text-left p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                          <span className="text-sm">{typeEmoji[inc.type] || '📋'}</span>
                          <p className="text-xs font-medium truncate flex-1">{inc.title}</p>
                        </button>
                      ))}
                      {activeIncidents.length === 0 && <p className="text-xs text-gray-400">No active incidents.</p>}
                    </div>
                  </div>
                )}
              </div>
            )}
            <button type="submit" className="btn-primary text-sm">Post</button>
          </form>
        </div>
      )}

      {/* Posts */}
      {loading ? <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div> : posts.length === 0 ? (
        <p className="text-center text-gray-400 py-16">No posts yet. Be the first to share something.</p>
      ) : (
        <div className="space-y-4">
          {posts.map((p) => {
            const liked = isLiked(p);
            const isEditing = editingPostId === p._id;
            return (
              <div key={p._id} className="card">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 bg-accent/10 rounded-full flex items-center justify-center text-accent font-bold text-xs">{p.authorName?.split(' ').map((n: string) => n[0]).join('')}</div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-semibold">{p.authorName}</p><p className="text-[11px] text-gray-400">{new Date(p.createdAt).toLocaleString()}</p></div>
                  {canEdit(p.authorId) && (
                    <div className="relative">
                      <button onClick={() => setMenuOpen(menuOpen === p._id ? null : p._id)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5"><MoreVertical className="w-4 h-4 text-gray-400" /></button>
                      {menuOpen === p._id && (
                        <div className="absolute right-0 top-8 bg-white dark:bg-[#1e2030] border border-gray-200 dark:border-white/10 rounded-xl shadow-lg z-20 py-1 w-32">
                          <button onClick={() => { setEditingPostId(p._id); setEditPostContent(p.content); setMenuOpen(null); }} className="flex items-center gap-2 w-full px-3 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"><Pencil className="w-3 h-3" /> Edit</button>
                          <button onClick={() => { handleDeletePost(p._id); setMenuOpen(null); }} className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 className="w-3 h-3" /> Delete</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mb-3">
                    <textarea value={editPostContent} onChange={(e) => setEditPostContent(e.target.value)} rows={3} className="input resize-none mb-2 text-sm" />
                    <div className="flex gap-2">
                      <button onClick={() => handleEditPost(p._id)} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"><Check className="w-3 h-3" /> Save</button>
                      <button onClick={() => setEditingPostId(null)} className="btn-ghost text-xs py-1.5 px-3">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">{p.content}</p>
                )}

                {p.incidentId && !isEditing && (
                  <Link href={`/incidents/${p.incidentId}`} className="flex items-center gap-3 p-3 mb-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl hover:border-accent/30 hover:bg-accent/5 transition-all group">
                    <span className="text-lg flex-shrink-0">{p.incident ? (typeEmoji[p.incident.type] || '📋') : '📋'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate group-hover:text-accent">{p.incident?.title || 'Linked Incident'}</p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">{p.incident?.location?.address?.slice(0, 50) || ''}</p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-accent flex-shrink-0" />
                  </Link>
                )}

                <div className="flex items-center gap-5 pt-3 border-t border-gray-100 dark:border-white/5 text-xs text-gray-500 dark:text-gray-400">
                  <button onClick={() => handleLike(p._id)} className={`flex items-center gap-1 transition-colors ${liked ? 'text-pink-500' : 'hover:text-pink-500'}`}><Heart className={`w-3.5 h-3.5 ${liked ? 'fill-pink-500' : ''}`} /> {p.likes || 0}</button>
                  <button onClick={() => setShowComments({ ...showComments, [p._id]: !showComments[p._id] })} className="flex items-center gap-1 hover:text-accent"><MessageCircle className="w-3.5 h-3.5" /> {p.comments?.length || 0} comments</button>
                </div>

                {showComments[p._id] && (
                  <div className="mt-3 pt-3 border-t border-gray-100 dark:border-white/5 space-y-2.5">
                    {(p.comments || []).map((c: any) => {
                      const cKey = `${p._id}:${c._id}`;
                      const isEC = editingCommentKey === cKey;
                      return (
                        <div key={c._id} className="flex gap-2 group">
                          <div className="w-6 h-6 bg-gray-100 dark:bg-white/10 rounded-full flex items-center justify-center text-[10px] font-bold text-gray-500 dark:text-gray-400 flex-shrink-0 mt-0.5">{c.authorName?.[0]?.toUpperCase()}</div>
                          <div className="flex-1 min-w-0">
                            {isEC ? (
                              <div><input value={editCommentContent} onChange={(e) => setEditCommentContent(e.target.value)} className="input text-xs py-1.5 mb-1.5" /><div className="flex gap-1.5"><button onClick={() => handleEditComment(p._id, c._id)} className="text-[11px] text-accent font-medium">Save</button><button onClick={() => setEditingCommentKey(null)} className="text-[11px] text-gray-400">Cancel</button></div></div>
                            ) : (
                              <div className="bg-gray-50 dark:bg-white/5 rounded-lg px-3 py-1.5 text-xs"><div className="flex items-center gap-2"><p className="font-medium">{c.authorName}</p><span className="text-[10px] text-gray-400">{new Date(c.createdAt).toLocaleString()}</span></div><p className="text-gray-600 dark:text-gray-400 mt-0.5">{c.content}</p></div>
                            )}
                          </div>
                          {canEdit(c.authorId) && !isEC && (
                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-1">
                              <button onClick={() => { setEditingCommentKey(cKey); setEditCommentContent(c.content); }} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-white/10"><Pencil className="w-3 h-3 text-gray-400" /></button>
                              <button onClick={() => handleDeleteComment(p._id, c._id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 className="w-3 h-3 text-gray-400 hover:text-red-500" /></button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    <div className="flex gap-2 pt-1">
                      <input value={commentText[p._id] || ''} onChange={(e) => setCommentText({ ...commentText, [p._id]: e.target.value })} className="input flex-1 text-xs py-1.5" placeholder="Write a comment..." onKeyDown={(e) => e.key === 'Enter' && handleComment(p._id)} />
                      <button onClick={() => handleComment(p._id)} className="btn-primary px-2.5 py-1.5"><Send className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
