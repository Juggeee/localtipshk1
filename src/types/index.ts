// TypeScript types for LocalTipsHK

export type UserRole = 'local' | 'visitor';

export type TipCategory = 'jidlo' | 'zabava' | 'sport' | 'kultura';

export interface Profile {
  id: string;
  username: string;
  role: UserRole;
  created_at: string;
}

export interface Tip {
  id: string;
  user_id: string;
  name: string;
  category: TipCategory;
  description: string;
  address: string;
  created_at: string;
  // Joined data
  profile?: Profile;
  useful_count?: number;
  not_useful_count?: number;
  user_rating?: boolean | null;
  comments_count?: number;
}

export interface Rating {
  id: string;
  tip_id: string;
  user_id: string;
  useful: boolean;
  created_at: string;
}

export interface Comment {
  id: string;
  tip_id: string;
  user_id: string;
  content: string;
  created_at: string;
  // Joined data
  profile?: Profile;
}

export const CATEGORY_LABELS: Record<TipCategory, string> = {
  jidlo: 'Jídlo',
  zabava: 'Zábava',
  sport: 'Sport',
  kultura: 'Kultura'
};

export const CATEGORY_COLORS: Record<TipCategory, string> = {
  jidlo: '#ff6b35',
  zabava: '#9b59b6',
  sport: '#27ae60',
  kultura: '#3498db'
};

export const CATEGORY_ICONS: Record<TipCategory, string> = {
  jidlo: '🍽️',
  zabava: '🎉',
  sport: '⚽',
  kultura: '🎭'
};
