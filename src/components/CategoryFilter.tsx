'use client';

import { TipCategory, CATEGORY_LABELS, CATEGORY_ICONS } from '@/types';

interface CategoryFilterProps {
    selected: TipCategory | null;
    onSelect: (category: TipCategory | null) => void;
}

const categories: TipCategory[] = ['jidlo', 'zabava', 'sport', 'kultura'];

export default function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
    return (
        <div className="category-filters">
            <button
                className={`filter-btn ${selected === null ? 'active' : ''}`}
                onClick={() => onSelect(null)}
            >
                🌟 Vše
            </button>

            {categories.map((category) => (
                <button
                    key={category}
                    className={`filter-btn ${selected === category ? 'active' : ''}`}
                    onClick={() => onSelect(category)}
                >
                    {CATEGORY_ICONS[category]} {CATEGORY_LABELS[category]}
                </button>
            ))}
        </div>
    );
}
