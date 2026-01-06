'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { UserRole } from '@/types';

export default function RegisterPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [role, setRole] = useState<UserRole>('visitor');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // 1. Create auth user
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password
        });

        if (authError) {
            setError(authError.message);
            setLoading(false);
            return;
        }

        if (!authData.user) {
            setError('Nepodařilo se vytvořit účet.');
            setLoading(false);
            return;
        }

        // 2. Create profile
        const { error: profileError } = await supabase
            .from('profiles')
            .insert({
                id: authData.user.id,
                username,
                role
            });

        if (profileError) {
            setError(profileError.message);
            setLoading(false);
            return;
        }

        router.push('/');
        router.refresh();
    };

    return (
        <div className="auth-page">
            <div className="card auth-card">
                <h1 className="auth-title">Registrace</h1>
                <p className="auth-subtitle">
                    Vytvořte si účet a začněte sdílet tipy.
                </p>

                {error && (
                    <div className="alert alert-error">{error}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Uživatelské jméno</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="vaše_jméno"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            minLength={3}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">E-mail</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="vas@email.cz"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Heslo</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Jaká je vaše role?</label>
                        <div className="role-selection">
                            <div
                                className={`role-option ${role === 'local' ? 'selected' : ''}`}
                                onClick={() => setRole('local')}
                            >
                                <div className="role-option-icon">🏠</div>
                                <div className="role-option-title">Místní</div>
                                <div className="role-option-desc">Bydlím v HK</div>
                            </div>
                            <div
                                className={`role-option ${role === 'visitor' ? 'selected' : ''}`}
                                onClick={() => setRole('visitor')}
                            >
                                <div className="role-option-icon">👋</div>
                                <div className="role-option-title">Návštěvník</div>
                                <div className="role-option-desc">Jsem tu na návštěvě</div>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Vytvářím účet...' : 'Vytvořit účet'}
                    </button>
                </form>

                <div className="auth-divider">
                    <span>nebo</span>
                </div>

                <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                    Máte již účet?{' '}
                    <Link href="/auth/login">Přihlaste se</Link>
                </p>
            </div>
        </div>
    );
}
