'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { TipCategory, CATEGORY_LABELS, CATEGORY_ICONS } from '@/types';

const categories: TipCategory[] = ['jidlo', 'zabava', 'sport', 'kultura'];

export default function NewTipPage() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [category, setCategory] = useState<TipCategory>('jidlo');
    const [description, setDescription] = useState('');
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        setIsLoggedIn(!!session);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            setError('Pro přidání tipu se musíte přihlásit.');
            setLoading(false);
            return;
        }

        const { error } = await supabase
            .from('tips')
            .insert({
                user_id: session.user.id,
                name,
                category,
                description,
                address
            });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            router.push('/');
        }
    };

    if (isLoggedIn === null) {
        return (
            <div className="loader" style={{ minHeight: '60vh' }}>
                <div className="loader-spinner"></div>
            </div>
        );
    }

    if (!isLoggedIn) {
        return (
            <div className="container page-section">
                <div className="empty-state">
                    <div className="empty-state-icon">🔒</div>
                    <h3 className="empty-state-title">Přihlášení vyžadováno</h3>
                    <p className="empty-state-text">Pro přidání tipu se musíte přihlásit.</p>
                    <Link href="/auth/login" className="btn btn-primary">
                        Přihlásit se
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

            <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                <h1 className="section-title" style={{ marginBottom: '30px' }}>
                    Přidat nový tip
                </h1>

                {error && (
                    <div className="alert alert-error">{error}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Název místa *</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="např. Kavárna U Lišky"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Kategorie *</label>
                        <select
                            className="form-select"
                            value={category}
                            onChange={(e) => setCategory(e.target.value as TipCategory)}
                            required
                        >
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {CATEGORY_ICONS[cat]} {CATEGORY_LABELS[cat]}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Popis *</label>
                        <textarea
                            className="form-textarea"
                            placeholder="Proč byste toto místo doporučili? Co zde můžete najít?"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                            rows={5}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Adresa *</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="např. Velké náměstí 123, Hradec Králové"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            required
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '16px', marginTop: '30px' }}>
                        <button
                            type="submit"
                            className="btn btn-primary btn-lg"
                            disabled={loading}
                        >
                            {loading ? 'Ukládám...' : '✨ Přidat tip'}
                        </button>
                        <Link href="/" className="btn btn-secondary btn-lg">
                            Zrušit
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
