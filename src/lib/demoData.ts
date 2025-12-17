// Demo data for development and testing
// This will be used when Supabase is not configured

import type { Institution, Comment, Rating, RatingStats, InstitutionWithStats } from '../types';

export const demoInstitutions: Institution[] = [
    {
        id: '1',
        name: 'Dewan Perwakilan Rakyat',
        acronym: 'DPR',
        description: 'Lembaga legislatif yang mewakili rakyat dalam pemerintahan Indonesia. Bertugas membuat undang-undang, mengawasi pemerintah, dan menetapkan anggaran negara.',
        category: 'legislatif',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '2',
        name: 'Komisi Pemberantasan Korupsi',
        acronym: 'KPK',
        description: 'Lembaga negara yang dibentuk untuk menangani kasus-kasus korupsi. Bertugas melakukan pencegahan, penindakan, dan pemberantasan korupsi.',
        category: 'lembaga_negara',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '3',
        name: 'Kementerian Keuangan',
        acronym: 'Kemenkeu',
        description: 'Kementerian yang bertugas menyelenggarakan urusan pemerintahan di bidang keuangan negara untuk membantu Presiden dalam menyelenggarakan pemerintahan negara.',
        category: 'kementerian',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '4',
        name: 'Mahkamah Konstitusi',
        acronym: 'MK',
        description: 'Lembaga tinggi negara dalam sistem ketatanegaraan Indonesia yang merupakan pemegang kekuasaan kehakiman bersama dengan Mahkamah Agung.',
        category: 'yudikatif',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '5',
        name: 'Kementerian Pendidikan dan Kebudayaan',
        acronym: 'Kemdikbud',
        description: 'Kementerian yang bertugas menyelenggarakan urusan pemerintahan di bidang pendidikan anak usia dini, pendidikan dasar, pendidikan menengah, dan kebudayaan.',
        category: 'kementerian',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '6',
        name: 'Badan Usaha Milik Negara',
        acronym: 'Pertamina',
        description: 'Perusahaan minyak dan gas bumi negara yang bertugas mengelola sektor energi Indonesia untuk kesejahteraan rakyat.',
        category: 'bumn',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '7',
        name: 'Mahkamah Agung',
        acronym: 'MA',
        description: 'Lembaga tinggi negara dalam sistem ketatanegaraan Indonesia yang merupakan pemegang kekuasaan kehakiman tertinggi.',
        category: 'yudikatif',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '8',
        name: 'Kepolisian Republik Indonesia',
        acronym: 'POLRI',
        description: 'Kepolisian nasional Indonesia yang bertugas menjaga keamanan dan ketertiban masyarakat serta menegakkan hukum.',
        category: 'eksekutif',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '9',
        name: 'Tentara Nasional Indonesia',
        acronym: 'TNI',
        description: 'Angkatan bersenjata Indonesia yang bertugas menjaga kedaulatan negara dan keutuhan wilayah Negara Kesatuan Republik Indonesia.',
        category: 'eksekutif',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '10',
        name: 'Badan Pemeriksa Keuangan',
        acronym: 'BPK',
        description: 'Lembaga tinggi negara yang bertugas memeriksa pengelolaan dan tanggung jawab keuangan negara.',
        category: 'lembaga_negara',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '11',
        name: 'Kementerian Kesehatan',
        acronym: 'Kemenkes',
        description: 'Kementerian yang bertugas menyelenggarakan urusan pemerintahan di bidang kesehatan untuk membantu Presiden dalam menyelenggarakan pemerintahan negara.',
        category: 'kementerian',
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: '12',
        name: 'Dewan Perwakilan Daerah',
        acronym: 'DPD',
        description: 'Lembaga tinggi negara dalam sistem ketatanegaraan Indonesia yang anggotanya merupakan perwakilan dari setiap provinsi.',
        category: 'legislatif',
        created_at: '2024-01-01T00:00:00Z',
    },
];

// Generate random ratings for demo
const generateRandomRatings = (institutionId: string, count: number): Rating[] => {
    const ratings: Rating[] = [];
    for (let i = 0; i < count; i++) {
        // Weighted random - more likely to get middle ratings
        const weights = [0.1, 0.15, 0.25, 0.3, 0.2]; // weights for 1-5
        let random = Math.random();
        let score = 1;
        for (let j = 0; j < weights.length; j++) {
            random -= weights[j];
            if (random <= 0) {
                score = j + 1;
                break;
            }
        }

        ratings.push({
            id: `${institutionId}-rating-${i}`,
            institution_id: institutionId,
            score,
            created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        });
    }
    return ratings;
};

// Generate demo ratings for all institutions
export const demoRatings: Rating[] = demoInstitutions.flatMap(inst =>
    generateRandomRatings(inst.id, Math.floor(Math.random() * 100) + 50)
);

// Demo comments
export const demoComments: Comment[] = [
    {
        id: 'c1',
        institution_id: '1',
        content: 'Semoga wakil rakyat yang terhormat lebih mendengarkan aspirasi rakyat kecil. Jangan hanya sibuk dengan kepentingan politik.',
        is_verified: true,
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'c2',
        institution_id: '1',
        content: 'Rapat-rapat yang lebih produktif dan transparan sangat diharapkan. Rakyat menonton!',
        is_verified: true,
        created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'c3',
        institution_id: '2',
        content: 'Tetap semangat memberantas korupsi! Jangan pernah menyerah melawan kejahatan kerah putih.',
        is_verified: true,
        created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'c4',
        institution_id: '2',
        content: 'Harap tingkatkan integritas dan independensi. Rakyat mengawasi setiap langkah kalian.',
        is_verified: true,
        created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'c5',
        institution_id: '3',
        content: 'Pengelolaan APBN harus lebih transparan dan efisien. Jangan sampai ada bocor ke sana-sini.',
        is_verified: true,
        created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'c6',
        institution_id: '4',
        content: 'Putusan yang adil dan tidak berpihak sangat diharapkan. Keadilan harus bisa dirasakan semua lapisan.',
        is_verified: true,
        created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'c7',
        institution_id: '5',
        content: 'Kurikulum pendidikan perlu terus diperbaiki. Anak-anak kita adalah masa depan bangsa!',
        is_verified: true,
        created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'c8',
        institution_id: '6',
        content: 'Harga BBM sudah naik terus, tapi pelayanan tidak membaik. Mohon perhatikan rakyat kecil.',
        is_verified: true,
        created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'c9',
        institution_id: '8',
        content: 'Pelayanan masyarakat harus lebih ramah dan cepat. Masyarakat butuh keamanan yang nyata.',
        is_verified: true,
        created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'c10',
        institution_id: '11',
        content: 'BPJS harus lebih baik lagi pelayanannya. Kesehatan rakyat adalah prioritas!',
        is_verified: true,
        created_at: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
    },
];

// Calculate rating statistics
export const calculateRatingStats = (institutionId: string): RatingStats => {
    const ratings = demoRatings.filter(r => r.institution_id === institutionId);
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    ratings.forEach(r => {
        distribution[r.score as keyof typeof distribution]++;
    });

    const total = ratings.length;
    const sum = ratings.reduce((acc, r) => acc + r.score, 0);
    const average = total > 0 ? sum / total : 0;

    return { average, total, distribution };
};

// Get institutions with stats
export const getInstitutionsWithStats = (): InstitutionWithStats[] => {
    return demoInstitutions.map(inst => ({
        ...inst,
        rating_stats: calculateRatingStats(inst.id),
        comment_count: demoComments.filter(c => c.institution_id === inst.id).length,
    }));
};

// Get comments for institution
export const getCommentsForInstitution = (institutionId: string): Comment[] => {
    return demoComments
        .filter(c => c.institution_id === institutionId)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
};

// Add new comment (demo mode)
let commentIdCounter = 100;
export const addComment = (institutionId: string, content: string): Comment => {
    const newComment: Comment = {
        id: `c${++commentIdCounter}`,
        institution_id: institutionId,
        content,
        is_verified: true,
        created_at: new Date().toISOString(),
    };
    demoComments.unshift(newComment);
    return newComment;
};

// Add new rating (demo mode)
let ratingIdCounter = 10000;
export const addRating = (institutionId: string, score: number): Rating => {
    const newRating: Rating = {
        id: `r${++ratingIdCounter}`,
        institution_id: institutionId,
        score,
        created_at: new Date().toISOString(),
    };
    demoRatings.push(newRating);
    return newRating;
};
