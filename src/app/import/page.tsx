'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { TipCategory, CATEGORY_LABELS } from '@/types';

interface ParsedTip {
    name: string;
    category: TipCategory;
    description: string;
    address: string;
    valid: boolean;
    error?: string;
}

const validCategories: TipCategory[] = ['jidlo', 'zabava', 'sport', 'kultura'];
const categoryMap: Record<string, TipCategory> = {
    'jidlo': 'jidlo',
    'jídlo': 'jidlo',
    'food': 'jidlo',
    'zabava': 'zabava',
    'zábava': 'zabava',
    'entertainment': 'zabava',
    'sport': 'sport',
    'kultura': 'kultura',
    'culture': 'kultura'
};

export default function ImportPage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
    const [dragOver, setDragOver] = useState(false);
    const [parsedTips, setParsedTips] = useState<ParsedTip[]>([]);
    const [importing, setImporting] = useState(false);
    const [importResult, setImportResult] = useState<{ success: number; failed: number } | null>(null);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        setIsLoggedIn(!!session);
    };

    const parseCategory = (cat: string): TipCategory | null => {
        const normalized = cat.toLowerCase().trim();
        return categoryMap[normalized] || null;
    };

    const parseTxtFile = (content: string): ParsedTip[] => {
        const lines = content.split('\n').filter(line => line.trim());

        return lines.map(line => {
            const parts = line.split('|').map(p => p.trim());

            if (parts.length < 4) {
                return {
                    name: parts[0] || '',
                    category: 'jidlo' as TipCategory,
                    description: '',
                    address: '',
                    valid: false,
                    error: 'Neplatný formát. Očekáván: Název | Kategorie | Popis | Adresa'
                };
            }

            const [name, categoryStr, description, address] = parts;
            const category = parseCategory(categoryStr);

            if (!category) {
                return {
                    name,
                    category: 'jidlo' as TipCategory,
                    description,
                    address,
                    valid: false,
                    error: `Neplatná kategorie: "${categoryStr}". Povolené: ${validCategories.join(', ')}`
                };
            }

            if (!name || !description || !address) {
                return {
                    name,
                    category,
                    description,
                    address,
                    valid: false,
                    error: 'Název, popis a adresa jsou povinné'
                };
            }

            return {
                name,
                category,
                description,
                address,
                valid: true
            };
        });
    };

    const handleFileSelect = async (file: File) => {
        if (!file.name.endsWith('.txt')) {
            alert('Prosím, vyberte .txt soubor');
            return;
        }

        const content = await file.text();
        const tips = parseTxtFile(content);
        setParsedTips(tips);
        setImportResult(null);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleImport = async () => {
        const validTips = parsedTips.filter(t => t.valid);

        if (validTips.length === 0) {
            alert('Žádné platné tipy k importu');
            return;
        }

        setImporting(true);

        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            alert('Pro import se musíte přihlásit');
            setImporting(false);
            return;
        }

        let success = 0;
        let failed = 0;

        for (const tip of validTips) {
            const { error } = await supabase
                .from('tips')
                .insert({
                    user_id: session.user.id,
                    name: tip.name,
                    category: tip.category,
                    description: tip.description,
                    address: tip.address
                });

            if (error) {
                failed++;
            } else {
                success++;
            }
        }

        setImportResult({ success, failed });
        setImporting(false);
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
                    <p className="empty-state-text">Pro import tipů se musíte přihlásit.</p>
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

            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h1 className="section-title" style={{ marginBottom: '16px' }}>
                    Import tipů z TXT
                </h1>

                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '30px' }}>
                    Nahrajte soubor .txt s tipy ve formátu: <code style={{
                        background: 'var(--color-bg-secondary)',
                        padding: '4px 8px',
                        borderRadius: '4px'
                    }}>Název | Kategorie | Popis | Adresa</code>
                </p>

                <div className="alert alert-warning" style={{ marginBottom: '24px' }}>
                    <strong>Povolené kategorie:</strong> jidlo, zabava, sport, kultura
                </div>

                {/* File Drop Zone */}
                <div
                    className={`file-drop-zone ${dragOver ? 'drag-over' : ''}`}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <div className="file-drop-icon">📄</div>
                    <div className="file-drop-text">
                        Přetáhněte sem .txt soubor nebo klikněte pro výběr
                    </div>
                    <div className="file-drop-hint">
                        Každý tip na novém řádku
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".txt"
                        onChange={handleFileInput}
                        style={{ display: 'none' }}
                    />
                </div>

                {/* Import Result */}
                {importResult && (
                    <div className="alert alert-success" style={{ marginTop: '24px' }}>
                        Import dokončen! Úspěšně: {importResult.success}, Selhalo: {importResult.failed}
                        <br />
                        <Link href="/" style={{ marginTop: '10px', display: 'inline-block' }}>
                            → Zobrazit tipy
                        </Link>
                    </div>
                )}

                {/* Parsed Tips Preview */}
                {parsedTips.length > 0 && !importResult && (
                    <div style={{ marginTop: '40px' }}>
                        <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>
                            Náhled ({parsedTips.filter(t => t.valid).length} platných z {parsedTips.length})
                        </h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {parsedTips.map((tip, index) => (
                                <div
                                    key={index}
                                    className="card"
                                    style={{
                                        padding: '16px',
                                        borderColor: tip.valid ? 'var(--color-success)' : 'var(--color-error)',
                                        opacity: tip.valid ? 1 : 0.7
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <strong>{tip.name || '(bez názvu)'}</strong>
                                            {tip.valid && (
                                                <span className={`category-badge ${tip.category}`} style={{ marginLeft: '10px' }}>
                                                    {CATEGORY_LABELS[tip.category]}
                                                </span>
                                            )}
                                            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                                                {tip.address}
                                            </p>
                                        </div>
                                        <span style={{
                                            color: tip.valid ? 'var(--color-success)' : 'var(--color-error)',
                                            fontSize: '13px'
                                        }}>
                                            {tip.valid ? '✓ OK' : `✗ ${tip.error}`}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ marginTop: '30px', display: 'flex', gap: '16px' }}>
                            <button
                                className="btn btn-primary btn-lg"
                                onClick={handleImport}
                                disabled={importing || parsedTips.filter(t => t.valid).length === 0}
                            >
                                {importing ? 'Importuji...' : `Importovat ${parsedTips.filter(t => t.valid).length} tipů`}
                            </button>
                            <button
                                className="btn btn-secondary btn-lg"
                                onClick={() => setParsedTips([])}
                            >
                                Zrušit
                            </button>
                        </div>
                    </div>
                )}

                {/* Example */}
                <div style={{ marginTop: '40px' }}>
                    <h3 style={{ fontSize: '16px', marginBottom: '12px', color: 'var(--color-text-secondary)' }}>
                        Příklad obsahu souboru:
                    </h3>
                    <pre style={{
                        background: 'var(--color-bg-secondary)',
                        padding: '20px',
                        borderRadius: 'var(--border-radius)',
                        overflow: 'auto',
                        fontSize: '13px',
                        lineHeight: '1.8'
                    }}>
                        {`Kavárna U Lišky | jidlo | Skvělá káva a domácí zákusky | Velké náměstí 123
Laser Game | zabava | Nejlepší laser arena v HK | Gočárova 500
Tenis Club | sport | Kvalitní tenisové kurty | Malšovice 45
Muzeum východních Čech | kultura | Zajímavé výstavy | Eliščino nábřeží 465`}
                    </pre>
                </div>
            </div>
        </div>
    );
}
