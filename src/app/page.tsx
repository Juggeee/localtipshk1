'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Tip, TipCategory } from '@/types';
import TipCard from '@/components/TipCard';
import CategoryFilter from '@/components/CategoryFilter';
import Link from 'next/link';

export default function Home() {
  const [tips, setTips] = useState<Tip[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<TipCategory | null>(null);

  useEffect(() => {
    loadTips();
  }, [selectedCategory]);

  const loadTips = async () => {
    setLoading(true);

    let query = supabase
      .from('tips')
      .select(`
        *,
        profile:profiles(*),
        ratings(useful),
        comments(id)
      `)
      .order('created_at', { ascending: false });

    if (selectedCategory) {
      query = query.eq('category', selectedCategory);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading tips:', error);
    } else {
      // Transform data to include counts
      const tipsWithCounts = data?.map(tip => ({
        ...tip,
        useful_count: tip.ratings?.filter((r: { useful: boolean }) => r.useful).length || 0,
        not_useful_count: tip.ratings?.filter((r: { useful: boolean }) => !r.useful).length || 0,
        comments_count: tip.comments?.length || 0
      })) || [];

      setTips(tipsWithCounts);
    }

    setLoading(false);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1 className="hero-title">LocalTipsHK</h1>
          <p className="hero-subtitle">
            Komunita místních tipů v Hradci Králové. Objevte nejlepší místa
            doporučená místními obyvateli nebo sdílejte své vlastní tipy!
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link href="/tips/new" className="btn btn-primary btn-lg">
              + Přidat tip
            </Link>
            <Link href="/auth/register" className="btn btn-secondary btn-lg">
              Připojit se
            </Link>
          </div>
        </div>
      </section>

      {/* Tips Section */}
      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Všechny tipy</h2>
          </div>

          <CategoryFilter
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          {loading ? (
            <div className="loader">
              <div className="loader-spinner"></div>
            </div>
          ) : tips.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📍</div>
              <h3 className="empty-state-title">Zatím žádné tipy</h3>
              <p className="empty-state-text">
                {selectedCategory
                  ? 'V této kategorii zatím nejsou žádné tipy.'
                  : 'Buďte první, kdo přidá tip!'}
              </p>
              <Link href="/tips/new" className="btn btn-primary">
                Přidat první tip
              </Link>
            </div>
          ) : (
            <div className="tips-grid">
              {tips.map((tip) => (
                <TipCard key={tip.id} tip={tip} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
