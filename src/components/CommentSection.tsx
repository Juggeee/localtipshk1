'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Comment } from '@/types';

interface CommentSectionProps {
    tipId: string;
}

export default function CommentSection({ tipId }: CommentSectionProps) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        loadComments();
        checkAuth();
    }, [tipId]);

    const checkAuth = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        setIsLoggedIn(!!session);
    };

    const loadComments = async () => {
        const { data, error } = await supabase
            .from('comments')
            .select(`
        *,
        profile:profiles(*)
      `)
            .eq('tip_id', tipId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error loading comments:', error);
        } else {
            setComments(data || []);
        }
        setLoading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!newComment.trim()) return;

        setSubmitting(true);

        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            alert('Pro přidání komentáře se musíte přihlásit.');
            setSubmitting(false);
            return;
        }

        const { error } = await supabase
            .from('comments')
            .insert({
                tip_id: tipId,
                user_id: session.user.id,
                content: newComment.trim()
            });

        if (error) {
            console.error('Error adding comment:', error);
            alert('Nepodařilo se přidat komentář.');
        } else {
            setNewComment('');
            await loadComments();
        }

        setSubmitting(false);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('cs-CZ', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="comments-section">
            <h3 className="comments-title">
                💬 Komentáře ({comments.length})
            </h3>

            {isLoggedIn ? (
                <form onSubmit={handleSubmit} style={{ marginBottom: '30px' }}>
                    <div className="form-group">
                        <textarea
                            className="form-textarea"
                            placeholder="Napište komentář..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            rows={3}
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={submitting || !newComment.trim()}
                    >
                        {submitting ? 'Odesílám...' : 'Přidat komentář'}
                    </button>
                </form>
            ) : (
                <div className="alert alert-warning" style={{ marginBottom: '30px' }}>
                    Pro přidání komentáře se musíte <a href="/auth/login">přihlásit</a>.
                </div>
            )}

            {loading ? (
                <div className="loader">
                    <div className="loader-spinner"></div>
                </div>
            ) : comments.length === 0 ? (
                <div className="empty-state" style={{ padding: '40px' }}>
                    <div className="empty-state-icon">💭</div>
                    <p className="empty-state-text">Zatím žádné komentáře. Buďte první!</p>
                </div>
            ) : (
                <div>
                    {comments.map((comment) => (
                        <div key={comment.id} className="comment">
                            <div className="comment-header">
                                <span className="comment-author">
                                    {comment.profile?.username || 'Neznámý uživatel'}
                                    {comment.profile && (
                                        <span className={`user-badge ${comment.profile.role}`} style={{ marginLeft: '8px' }}>
                                            {comment.profile.role === 'local' ? '🏠' : '👋'}
                                        </span>
                                    )}
                                </span>
                                <span className="comment-date">{formatDate(comment.created_at)}</span>
                            </div>
                            <p className="comment-content">{comment.content}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
