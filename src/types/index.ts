// TypeScript types for the Government Rating Platform

export interface Institution {
  id: string;
  name: string;
  acronym: string;
  description: string;
  category: InstitutionCategory;
  logo_url?: string;
  created_at: string;
}

export type InstitutionCategory =
  | 'eksekutif'
  | 'legislatif'
  | 'yudikatif'
  | 'lembaga_negara'
  | 'kementerian'
  | 'bumn';

// Public Figures
export interface PublicFigure {
  id: string;
  name: string;
  position: string;
  description: string;
  category: PublicFigureCategory;
  image_url?: string;
  created_at: string;
}

export type PublicFigureCategory =
  | 'presiden'
  | 'menteri'
  | 'anggota_dpr'
  | 'gubernur'
  | 'pejabat'
  | 'lainnya';

export interface PublicFigureWithStats extends PublicFigure {
  rating_stats: RatingStats;
  comment_count: number;
}

export interface Rating {
  id: string;
  institution_id?: string;
  public_figure_id?: string;
  score: number; // 1-5
  created_at: string;
}

export interface Comment {
  id: string;
  institution_id?: string;
  public_figure_id?: string;
  content: string;
  image_url?: string;
  is_verified: boolean;
  created_at: string;
}

export interface RatingStats {
  average: number;
  total: number;
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export interface InstitutionWithStats extends Institution {
  rating_stats: RatingStats;
  comment_count: number;
}

// Admin
export interface Admin {
  id: string;
  username: string;
  password_hash: string;
  created_at: string;
}

export const CATEGORY_LABELS: Record<InstitutionCategory, string> = {
  eksekutif: 'Eksekutif',
  legislatif: 'Legislatif',
  yudikatif: 'Yudikatif',
  lembaga_negara: 'Lembaga Negara',
  kementerian: 'Kementerian',
  bumn: 'BUMN',
};

export const CATEGORY_COLORS: Record<InstitutionCategory, string> = {
  eksekutif: '#dc2626',
  legislatif: '#2563eb',
  yudikatif: '#7c3aed',
  lembaga_negara: '#0891b2',
  kementerian: '#059669',
  bumn: '#d97706',
};

export const PUBLIC_FIGURE_LABELS: Record<PublicFigureCategory, string> = {
  presiden: 'Presiden',
  menteri: 'Menteri',
  anggota_dpr: 'Anggota DPR',
  gubernur: 'Gubernur',
  pejabat: 'Pejabat',
  lainnya: 'Lainnya',
};

export const PUBLIC_FIGURE_COLORS: Record<PublicFigureCategory, string> = {
  presiden: '#dc2626',
  menteri: '#2563eb',
  anggota_dpr: '#7c3aed',
  gubernur: '#0891b2',
  pejabat: '#059669',
  lainnya: '#6b7280',
};
