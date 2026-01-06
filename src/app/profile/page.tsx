'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Profile, Tip, CATEGORY_LABELS, CATEGORY_ICONS } from '@/types';

export default function ProfilePage() {
    const router = useRouter();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [tips, setTips] = useState<Tip[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            router.push('/auth/login');
            return;
        }

        // Load profile
        const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

        setProfile(profileData);

        // Load user's tips
        const { data: tipsData } = await supabase
            .from('tips')
            .select(`
        *,
        ratings(useful),
        comments(id)
      `)
            .eq('user_id', session.user.id)
            .order('created_at', { ascending: false });

        const tipsWithCounts = tipsData?.map(tip => ({
            ...tip,
            useful_count: tip.ratings?.filter((r: { useful: boolean }) => r.useful).length || 0,
            comments_count: tip.comments?.length || 0
        })) || [];

        setTips(tipsWithCounts);
        setLoading(false);
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/');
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

    if (!profile) {
        return (
            <div className="container page-section">
                <div className="empty-state">
                    <div className="empty-state-icon">😕</div>
                    <h3 className="empty-state-title">Profil nenalezen</h3>
                    <Link href="/auth/login" className="btn btn-primary">
                        Přihlásit se
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container page-section">
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                {/* Profile Header */}
                <div className="card" style={{ marginBottom: '40px', textAlign: 'center', padding: '40px' }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        background: 'var(--gradient-button)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '36px',
                        margin: '0 auto 20px'
                    }}>
                        {profile.role === 'local' ? '🏠' : '👋'}
                    </div>

                    <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>{profile.username}</h1>

                    <span className={`user-badge ${profile.role}`} style={{ fontSize: '14px', padding: '8px 16px' }}>
                        {profile.role === 'local' ? '🏠 Místní obyvatel' : '👋 Návštěvník'}
                    </span>

                    <p style={{ color: 'var(--color-text-muted)', marginTop: '16px', fontSize: '14px' }}>
                        Členem od {formatDate(profile.created_at)}
                    </p>

                    <div style={{ marginTop: '24px', display: 'flex', gap: '16px', justifyContent: 'center' }}>
                        <Link href="/tips/new" className="btn btn-primary">
                            + Přidat tip
                        </Link>
                        <button onClick={handleLogout} className="btn btn-secondary">
                            Odhlásit se
                        </button>
                    </div>
                </div>

                {/* User's Tips */}
                <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>
                    Vaše tipy ({tips.length})
                </h2>

                {tips.length === 0 ? (
                    <div className="empty-state" style={{ padding: '40px' }}>
                        <div className="empty-state-icon">📝</div>
                        <h3 className="empty-state-title">Zatím žádné tipy</h3>
                        <p className="empty-state-text">Přidejte svůj první tip a pomozte ostatním!</p>
                        <Link href="/tips/new" className="btn btn-primary">
                            Přidat tip
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {tips.map((tip) => (
                            <Link key={tip.id} href={`/tips/${tip.id}`} style={{ textDecoration: 'none' }}>
                                <div className="card" style={{ padding: '20px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <h3 style={{ fontSize: '18px', marginBottom: '4px' }}>{tip.name}</h3>
                                            <p style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>
                                                📍 {tip.address}
                                            </p>
                                        </div>
                                        <span className={`category-badge ${tip.category}`}>
                                            {CATEGORY_ICONS[tip.category]} {CATEGORY_LABELS[tip.category]}
                                        </span>
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        gap: '20px',
                                        marginTop: '12px',
                                        fontSize: '13px',
                                        color: 'var(--color-text-muted)'
                                    }}>
                                        <span>👍 {tip.useful_count} užitečné</span>
                                        <span>💬 {tip.comments_count} komentářů</span>
                                        <span>{formatDate(tip.created_at)}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
