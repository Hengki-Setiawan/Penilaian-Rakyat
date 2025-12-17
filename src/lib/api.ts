// API functions for Turso database operations
import turso, { isTursoConfigured } from './turso';
import type { Institution, Comment, Rating, RatingStats, InstitutionWithStats } from '../types';
import {
    demoInstitutions,
    demoRatings,
    demoComments,
    calculateRatingStats as calculateDemoStats,
    getCommentsForInstitution as getDemoComments,
    addComment as addDemoComment,
    addRating as addDemoRating,
} from './demoData';

// Helper to generate unique IDs
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// ============ INSTITUTIONS ============

export const getInstitutions = async (): Promise<Institution[]> => {
    if (!isTursoConfigured()) {
        return demoInstitutions;
    }

    try {
        const result = await turso.execute('SELECT * FROM institutions ORDER BY name');
        return result.rows.map(row => ({
            id: row.id as string,
            name: row.name as string,
            acronym: row.acronym as string,
            description: row.description as string,
            category: row.category as Institution['category'],
            created_at: row.created_at as string,
        }));
    } catch (error) {
        console.error('Error fetching institutions:', error);
        return demoInstitutions;
    }
};

export const getInstitutionById = async (id: string): Promise<Institution | null> => {
    if (!isTursoConfigured()) {
        return demoInstitutions.find(inst => inst.id === id) || null;
    }

    try {
        const result = await turso.execute({
            sql: 'SELECT * FROM institutions WHERE id = ?',
            args: [id],
        });

        if (result.rows.length === 0) return null;

        const row = result.rows[0];
        return {
            id: row.id as string,
            name: row.name as string,
            acronym: row.acronym as string,
            description: row.description as string,
            category: row.category as Institution['category'],
            created_at: row.created_at as string,
        };
    } catch (error) {
        console.error('Error fetching institution:', error);
        return demoInstitutions.find(inst => inst.id === id) || null;
    }
};

// ============ RATINGS ============

export const getRatingsForInstitution = async (institutionId: string): Promise<Rating[]> => {
    if (!isTursoConfigured()) {
        return demoRatings.filter(r => r.institution_id === institutionId);
    }

    try {
        const result = await turso.execute({
            sql: 'SELECT * FROM ratings WHERE institution_id = ? ORDER BY created_at DESC',
            args: [institutionId],
        });

        return result.rows.map(row => ({
            id: row.id as string,
            institution_id: row.institution_id as string,
            score: row.score as number,
            created_at: row.created_at as string,
        }));
    } catch (error) {
        console.error('Error fetching ratings:', error);
        return demoRatings.filter(r => r.institution_id === institutionId);
    }
};

export const addRating = async (institutionId: string, score: number): Promise<Rating> => {
    const newRating: Rating = {
        id: generateId(),
        institution_id: institutionId,
        score,
        created_at: new Date().toISOString(),
    };

    if (!isTursoConfigured()) {
        return addDemoRating(institutionId, score);
    }

    try {
        await turso.execute({
            sql: 'INSERT INTO ratings (id, institution_id, score, created_at) VALUES (?, ?, ?, ?)',
            args: [newRating.id, newRating.institution_id || null, newRating.score, newRating.created_at],
        });
        return newRating;
    } catch (error) {
        console.error('Error adding rating:', error);
        return addDemoRating(institutionId, score);
    }
};

export const calculateRatingStats = async (institutionId: string): Promise<RatingStats> => {
    if (!isTursoConfigured()) {
        return calculateDemoStats(institutionId);
    }

    try {
        const ratings = await getRatingsForInstitution(institutionId);
        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

        ratings.forEach(r => {
            distribution[r.score as keyof typeof distribution]++;
        });

        const total = ratings.length;
        const sum = ratings.reduce((acc, r) => acc + r.score, 0);
        const average = total > 0 ? sum / total : 0;

        return { average, total, distribution };
    } catch (error) {
        console.error('Error calculating rating stats:', error);
        return calculateDemoStats(institutionId);
    }
};

// ============ COMMENTS ============

export const getCommentsForInstitution = async (institutionId: string): Promise<Comment[]> => {
    if (!isTursoConfigured()) {
        return getDemoComments(institutionId);
    }

    try {
        const result = await turso.execute({
            sql: 'SELECT * FROM comments WHERE institution_id = ? ORDER BY created_at DESC',
            args: [institutionId],
        });

        return result.rows.map(row => ({
            id: row.id as string,
            institution_id: row.institution_id as string,
            content: row.content as string,
            image_url: row.image_url as string | undefined,
            is_verified: Boolean(row.is_verified),
            created_at: row.created_at as string,
        }));
    } catch (error) {
        console.error('Error fetching comments:', error);
        return getDemoComments(institutionId);
    }
};

export const addComment = async (institutionId: string, content: string, imageUrl?: string): Promise<Comment> => {
    const newComment: Comment = {
        id: generateId(),
        institution_id: institutionId,
        content,
        image_url: imageUrl,
        is_verified: !imageUrl, // Auto-verify if no image
        created_at: new Date().toISOString(),
    };

    if (!isTursoConfigured()) {
        return addDemoComment(institutionId, content);
    }

    try {
        await turso.execute({
            sql: 'INSERT INTO comments (id, institution_id, content, image_url, is_verified, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            args: [newComment.id, newComment.institution_id || null, newComment.content, newComment.image_url || null, newComment.is_verified ? 1 : 0, newComment.created_at],
        });
        return newComment;
    } catch (error) {
        console.error('Error adding comment:', error);
        return addDemoComment(institutionId, content);
    }
};

// ============ AGGREGATED DATA ============

export const getInstitutionsWithStats = async (): Promise<InstitutionWithStats[]> => {
    const institutions = await getInstitutions();

    const results: InstitutionWithStats[] = [];

    for (const inst of institutions) {
        const rating_stats = await calculateRatingStats(inst.id);
        const comments = await getCommentsForInstitution(inst.id);

        results.push({
            ...inst,
            rating_stats,
            comment_count: comments.length,
        });
    }

    return results;
};

export const getAllRatings = async (): Promise<Rating[]> => {
    if (!isTursoConfigured()) {
        return demoRatings;
    }

    try {
        const result = await turso.execute('SELECT * FROM ratings');
        return result.rows.map(row => ({
            id: row.id as string,
            institution_id: row.institution_id as string,
            score: row.score as number,
            created_at: row.created_at as string,
        }));
    } catch (error) {
        console.error('Error fetching all ratings:', error);
        return demoRatings;
    }
};

export const getAllComments = async (): Promise<Comment[]> => {
    if (!isTursoConfigured()) {
        return demoComments;
    }

    try {
        const result = await turso.execute('SELECT * FROM comments ORDER BY created_at DESC');
        return result.rows.map(row => ({
            id: row.id as string,
            institution_id: row.institution_id as string,
            content: row.content as string,
            image_url: row.image_url as string | undefined,
            is_verified: Boolean(row.is_verified),
            created_at: row.created_at as string,
        }));
    } catch (error) {
        console.error('Error fetching all comments:', error);
        return demoComments;
    }
};
