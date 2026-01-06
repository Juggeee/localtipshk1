'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Tip, CATEGORY_LABELS, CATEGORY_ICONS } from '@/types';
import RatingButtons from '@/components/RatingButtons';
import CommentSection from '@/components/CommentSection';

export default function TipDetailPage() {
    const params = useParams();
    const [tip, setTip] = useState<Tip | null>(null);
    const [loading, setLoading] = useState(true);
    const [userRating, setUserRating] = useState<boolean | null>(null);

    useEffect(() => {
        loadTip();
    }, [params.id]);

    const loadTip = async () => {
        const { data: { session } } = await supabase.auth.getSession();

        const { data, error } = await supabase
            .from('tips')
            .select(`
        *,
        profile:profiles(*),
        ratings(useful, user_id),
        comments(id)
      `)
            .eq('id', params.id)
            .single();

        if (error) {
            console.error('Error loading tip:', error);
        } else if (data) {
            const tipData = {
                ...data,
                useful_count: data.ratings?.filter((r: { useful: boolean }) => r.useful).length || 0,
                not_useful_count: data.ratings?.filter((r: { useful: boolean }) => !r.useful).length || 0,
                comments_count: data.comments?.length || 0
            };

            setTip(tipData);

            // Check user's rating
            if (session) {
                const userRatingData = data.ratings?.find(
                    (r: { user_id: string }) => r.user_id === session.user.id
                );
                if (userRatingData) {
                    setUserRating(userRatingData.useful);
                }
            }
        }

        setLoading(false);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('cs-CZ', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="loader" style={{ minHeight: '60vh' }}>
                <div className="loader-spinner"></div>
            </div>
        );
    }

    if (!tip) {
        return (
            <div className="container page-section">
                <div className="empty-state">
                    <div className="empty-state-icon">😕</div>
                    <h3 className="empty-state-title">Tip nenalezen</h3>
                    <p className="empty-state-text">Tento tip neexistuje nebo byl smazán.</p>
                    <Link href="/" className="btn btn-primary">
                        Zpět na hlavní stránku
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container page-section">
            <Link href="/" className="back-link">
                ← Zpět na všechny tipy
            </Link>

            <div className="tip-detail">
                <div className="tip-detail-header">
                    <span className={`category-badge ${tip.category}`}>
                        {CATEGORY_ICONS[tip.category]} {CATEGORY_LABELS[tip.category]}
                    </span>

                    <h1 className="tip-detail-title">{tip.name}</h1>

                    <div className="tip-detail-meta">
                        <span className="tip-detail-address">
                            📍 {tip.address}
                        </span>

                        {tip.profile && (
                            <span className={`user-badge ${tip.profile.role}`}>
                                {tip.profile.role === 'local' ? '🏠 Místní' : '👋 Návštěvník'}: {tip.profile.username}
                            </span>
                        )}

                        <span style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>
                            {formatDate(tip.created_at)}
                        </span>
                    </div>
                </div>

                <p className="tip-detail-content">{tip.description}</p>

                <div className="tip-detail-actions">
                    <div style={{ marginRight: 'auto' }}>
                        <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginRight: '16px' }}>
                            Je tento tip užitečný?
                        </span>
                    </div>
                    <RatingButtons
                        tipId={tip.id}
                        usefulCount={tip.useful_count || 0}
                        notUsefulCount={tip.not_useful_count || 0}
                        userRating={userRating}
                        onRatingChange={loadTip}
                    />
                </div>

                <CommentSection tipId={tip.id} />
            </div>
        </div>
    );
}
