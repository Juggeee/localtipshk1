'use client';

import Link from 'next/link';
import { Tip, CATEGORY_LABELS, CATEGORY_ICONS } from '@/types';

interface TipCardProps {
    tip: Tip;
}

export default function TipCard({ tip }: TipCardProps) {
    return (
        <Link href={`/tips/${tip.id}`} style={{ textDecoration: 'none' }}>
            <article className="card tip-card">
                <div className="tip-card-header">
                    <div>
                        <h3 className="tip-card-title">{tip.name}</h3>
                        <div className="tip-card-address">
                            <span>📍</span>
                            {tip.address}
                        </div>
                    </div>
                    <span className={`category-badge ${tip.category}`}>
                        {CATEGORY_ICONS[tip.category]} {CATEGORY_LABELS[tip.category]}
                    </span>
                </div>

                <p className="tip-card-description">
                    {tip.description.length > 150
                        ? tip.description.substring(0, 150) + '...'
                        : tip.description}
                </p>

                <div className="tip-card-footer">
                    <div className="tip-stats">
                        <span className="tip-stat">
                            <span className="tip-stat-icon">👍</span>
                            {tip.useful_count || 0} užitečné
                        </span>
                        <span className="tip-stat">
                            <span className="tip-stat-icon">💬</span>
                            {tip.comments_count || 0} komentářů
                        </span>
                    </div>

                    {tip.profile && (
                        <span className={`user-badge ${tip.profile.role}`}>
                            {tip.profile.role === 'local' ? '🏠' : '👋'} {tip.profile.username}
                        </span>
                    )}
                </div>
            </article>
        </Link>
    );
}
