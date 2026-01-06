'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

interface RatingButtonsProps {
    tipId: string;
    usefulCount: number;
    notUsefulCount: number;
    userRating: boolean | null;
    onRatingChange?: () => void;
}

export default function RatingButtons({
    tipId,
    usefulCount,
    notUsefulCount,
    userRating,
    onRatingChange
}: RatingButtonsProps) {
    const [loading, setLoading] = useState(false);
    const [rating, setRating] = useState<boolean | null>(userRating);
    const [counts, setCounts] = useState({
        useful: usefulCount,
        notUseful: notUsefulCount
    });

    const handleRate = async (useful: boolean) => {
        setLoading(true);

        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            alert('Pro hodnocení se musíte přihlásit.');
            setLoading(false);
            return;
        }

        try {
            if (rating === useful) {
                // Remove rating
                await supabase
                    .from('ratings')
                    .delete()
                    .eq('tip_id', tipId)
                    .eq('user_id', session.user.id);

                setRating(null);
                setCounts(prev => ({
                    ...prev,
                    [useful ? 'useful' : 'notUseful']: prev[useful ? 'useful' : 'notUseful'] - 1
                }));
            } else {
                // Add or update rating
                const { error } = await supabase
                    .from('ratings')
                    .upsert({
                        tip_id: tipId,
                        user_id: session.user.id,
                        useful
                    }, {
                        onConflict: 'tip_id,user_id'
                    });

                if (error) throw error;

                // Update counts
                if (rating !== null) {
                    setCounts(prev => ({
                        useful: useful ? prev.useful + 1 : prev.useful - 1,
                        notUseful: useful ? prev.notUseful - 1 : prev.notUseful + 1
                    }));
                } else {
                    setCounts(prev => ({
                        ...prev,
                        [useful ? 'useful' : 'notUseful']: prev[useful ? 'useful' : 'notUseful'] + 1
                    }));
                }

                setRating(useful);
            }

            if (onRatingChange) onRatingChange();
        } catch (error) {
            console.error('Rating error:', error);
        }

        setLoading(false);
    };

    return (
        <div className="rating-buttons">
            <button
                className={`rating-btn ${rating === true ? 'active useful' : ''}`}
                onClick={() => handleRate(true)}
                disabled={loading}
            >
                👍 {counts.useful}
            </button>
            <button
                className={`rating-btn ${rating === false ? 'active not-useful' : ''}`}
                onClick={() => handleRate(false)}
                disabled={loading}
            >
                👎 {counts.notUseful}
            </button>
        </div>
    );
}
