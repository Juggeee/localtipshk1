'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';

export default function Header() {
    const [user, setUser] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();

            if (session?.user) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single();

                setUser(profile);
            }
            setLoading(false);
        };

        getUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (session?.user) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single();

                setUser(profile);
            } else {
                setUser(null);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setUser(null);
    };

    return (
        <header className="header">
            <div className="container header-content">
                <Link href="/" className="logo">
                    <span className="logo-icon">📍</span>
                    LocalTipsHK
                </Link>

                <nav className="nav">
                    <Link href="/" className="nav-link">
                        Tipy
                    </Link>

                    {!loading && (
                        <>
                            {user ? (
                                <>
                                    <Link href="/tips/new" className="nav-link">
                                        + Přidat tip
                                    </Link>
                                    <Link href="/import" className="nav-link">
                                        Import
                                    </Link>
                                    <Link href="/profile" className="nav-link">
                                        {user.username}
                                        <span className={`user-badge ${user.role}`} style={{ marginLeft: '8px' }}>
                                            {user.role === 'local' ? '🏠 Místní' : '👋 Návštěvník'}
                                        </span>
                                    </Link>
                                    <button onClick={handleLogout} className="btn btn-ghost btn-sm">
                                        Odhlásit
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link href="/auth/login" className="nav-link">
                                        Přihlásit
                                    </Link>
                                    <Link href="/auth/register" className="btn btn-primary btn-sm">
                                        Registrace
                                    </Link>
                                </>
                            )}
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
