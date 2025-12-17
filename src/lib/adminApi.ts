// Admin API functions for Turso database
import turso, { isTursoConfigured } from './turso';
import type { Institution, PublicFigure, Rating, Comment } from '../types';

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// ============ ADMIN AUTH ============

export const verifyAdmin = async (username: string, password: string): Promise<boolean> => {
    if (!isTursoConfigured()) {
        // Demo mode - allow default admin
        return username === 'eng' && password === 'SHADOWofsetiawan164';
    }

    try {
        const result = await turso.execute({
            sql: 'SELECT password_hash FROM admins WHERE username = ?',
            args: [username],
        });

        if (result.rows.length === 0) return false;

        const storedHash = result.rows[0].password_hash as string;
        const inputHash = btoa(password);

        return storedHash === inputHash;
    } catch (error) {
        console.error('Error verifying admin:', error);
        return false;
    }
};

// ============ INSTITUTIONS CRUD ============

export const createInstitution = async (data: Omit<Institution, 'id' | 'created_at'>): Promise<Institution> => {
    const newInst: Institution = {
        id: generateId(),
        ...data,
        created_at: new Date().toISOString(),
    };

    if (!isTursoConfigured()) {
        return newInst;
    }

    await turso.execute({
        sql: 'INSERT INTO institutions (id, name, acronym, description, category, logo_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        args: [newInst.id, newInst.name, newInst.acronym, newInst.description, newInst.category, newInst.logo_url || null, newInst.created_at],
    });

    return newInst;
};

export const updateInstitution = async (id: string, data: Partial<Institution>): Promise<boolean> => {
    if (!isTursoConfigured()) return true;

    const updates: string[] = [];
    const args: (string | null)[] = [];

    if (data.name) { updates.push('name = ?'); args.push(data.name); }
    if (data.acronym) { updates.push('acronym = ?'); args.push(data.acronym); }
    if (data.description !== undefined) { updates.push('description = ?'); args.push(data.description); }
    if (data.category) { updates.push('category = ?'); args.push(data.category); }
    if (data.logo_url !== undefined) { updates.push('logo_url = ?'); args.push(data.logo_url || null); }

    args.push(id);

    await turso.execute({
        sql: `UPDATE institutions SET ${updates.join(', ')} WHERE id = ?`,
        args,
    });

    return true;
};

export const deleteInstitution = async (id: string): Promise<boolean> => {
    if (!isTursoConfigured()) return true;

    await turso.execute({ sql: 'DELETE FROM ratings WHERE institution_id = ?', args: [id] });
    await turso.execute({ sql: 'DELETE FROM comments WHERE institution_id = ?', args: [id] });
    await turso.execute({ sql: 'DELETE FROM institutions WHERE id = ?', args: [id] });

    return true;
};

// ============ PUBLIC FIGURES CRUD ============

export const getPublicFigures = async (): Promise<PublicFigure[]> => {
    if (!isTursoConfigured()) return [];

    const result = await turso.execute('SELECT * FROM public_figures ORDER BY name');
    return result.rows.map(row => ({
        id: row.id as string,
        name: row.name as string,
        position: row.position as string,
        description: row.description as string,
        category: row.category as PublicFigure['category'],
        image_url: row.image_url as string | undefined,
        created_at: row.created_at as string,
    }));
};

export const getPublicFigureById = async (id: string): Promise<PublicFigure | null> => {
    if (!isTursoConfigured()) return null;

    const result = await turso.execute({ sql: 'SELECT * FROM public_figures WHERE id = ?', args: [id] });
    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
        id: row.id as string,
        name: row.name as string,
        position: row.position as string,
        description: row.description as string,
        category: row.category as PublicFigure['category'],
        image_url: row.image_url as string | undefined,
        created_at: row.created_at as string,
    };
};

export const createPublicFigure = async (data: Omit<PublicFigure, 'id' | 'created_at'>): Promise<PublicFigure> => {
    const newFig: PublicFigure = {
        id: generateId(),
        ...data,
        created_at: new Date().toISOString(),
    };

    if (!isTursoConfigured()) return newFig;

    await turso.execute({
        sql: 'INSERT INTO public_figures (id, name, position, description, category, image_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        args: [newFig.id, newFig.name, newFig.position, newFig.description, newFig.category, newFig.image_url || null, newFig.created_at],
    });

    return newFig;
};

export const updatePublicFigure = async (id: string, data: Partial<PublicFigure>): Promise<boolean> => {
    if (!isTursoConfigured()) return true;

    const updates: string[] = [];
    const args: (string | null)[] = [];

    if (data.name) { updates.push('name = ?'); args.push(data.name); }
    if (data.position) { updates.push('position = ?'); args.push(data.position); }
    if (data.description !== undefined) { updates.push('description = ?'); args.push(data.description); }
    if (data.category) { updates.push('category = ?'); args.push(data.category); }
    if (data.image_url !== undefined) { updates.push('image_url = ?'); args.push(data.image_url || null); }

    args.push(id);

    await turso.execute({
        sql: `UPDATE public_figures SET ${updates.join(', ')} WHERE id = ?`,
        args,
    });

    return true;
};

export const deletePublicFigure = async (id: string): Promise<boolean> => {
    if (!isTursoConfigured()) return true;

    await turso.execute({ sql: 'DELETE FROM ratings WHERE public_figure_id = ?', args: [id] });
    await turso.execute({ sql: 'DELETE FROM comments WHERE public_figure_id = ?', args: [id] });
    await turso.execute({ sql: 'DELETE FROM public_figures WHERE id = ?', args: [id] });

    return true;
};

// ============ RATINGS MANAGEMENT ============

export const getAllRatingsWithDetails = async (): Promise<(Rating & { target_name: string; target_type: string })[]> => {
    if (!isTursoConfigured()) return [];

    const result = await turso.execute(`
    SELECT r.*, 
           COALESCE(i.name, pf.name) as target_name,
           CASE WHEN i.id IS NOT NULL THEN 'institution' ELSE 'public_figure' END as target_type
    FROM ratings r
    LEFT JOIN institutions i ON r.institution_id = i.id
    LEFT JOIN public_figures pf ON r.public_figure_id = pf.id
    ORDER BY r.created_at DESC
  `);

    return result.rows.map(row => ({
        id: row.id as string,
        institution_id: row.institution_id as string | undefined,
        public_figure_id: row.public_figure_id as string | undefined,
        score: row.score as number,
        created_at: row.created_at as string,
        target_name: row.target_name as string,
        target_type: row.target_type as string,
    }));
};

export const deleteRating = async (id: string): Promise<boolean> => {
    if (!isTursoConfigured()) return true;
    await turso.execute({ sql: 'DELETE FROM ratings WHERE id = ?', args: [id] });
    return true;
};

// ============ COMMENTS MANAGEMENT ============

export const getAllCommentsWithDetails = async (): Promise<(Comment & { target_name: string; target_type: string })[]> => {
    if (!isTursoConfigured()) return [];

    const result = await turso.execute(`
    SELECT c.*, 
           COALESCE(i.name, pf.name) as target_name,
           CASE WHEN i.id IS NOT NULL THEN 'institution' ELSE 'public_figure' END as target_type
    FROM comments c
    LEFT JOIN institutions i ON c.institution_id = i.id
    LEFT JOIN public_figures pf ON c.public_figure_id = pf.id
    ORDER BY c.created_at DESC
  `);

    return result.rows.map(row => ({
        id: row.id as string,
        institution_id: row.institution_id as string | undefined,
        public_figure_id: row.public_figure_id as string | undefined,
        content: row.content as string,
        image_url: row.image_url as string | undefined,
        is_verified: Boolean(row.is_verified),
        created_at: row.created_at as string,
        target_name: row.target_name as string,
        target_type: row.target_type as string,
    }));
};

export const verifyComment = async (id: string): Promise<boolean> => {
    if (!isTursoConfigured()) return true;
    await turso.execute({ sql: 'UPDATE comments SET is_verified = 1 WHERE id = ?', args: [id] });
    return true;
};

export const deleteComment = async (id: string): Promise<boolean> => {
    if (!isTursoConfigured()) return true;
    await turso.execute({ sql: 'DELETE FROM comments WHERE id = ?', args: [id] });
    return true;
};

// ============ PUBLIC FIGURE RATINGS & COMMENTS ============

export const addPublicFigureRating = async (publicFigureId: string, score: number): Promise<Rating> => {
    const newRating: Rating = {
        id: generateId(),
        public_figure_id: publicFigureId,
        score,
        created_at: new Date().toISOString(),
    };

    if (!isTursoConfigured()) return newRating;

    await turso.execute({
        sql: 'INSERT INTO ratings (id, public_figure_id, score, created_at) VALUES (?, ?, ?, ?)',
        args: [newRating.id, newRating.public_figure_id || null, newRating.score, newRating.created_at],
    });

    return newRating;
};

export const getPublicFigureRatings = async (publicFigureId: string): Promise<Rating[]> => {
    if (!isTursoConfigured()) return [];

    const result = await turso.execute({
        sql: 'SELECT * FROM ratings WHERE public_figure_id = ? ORDER BY created_at DESC',
        args: [publicFigureId],
    });

    return result.rows.map(row => ({
        id: row.id as string,
        public_figure_id: row.public_figure_id as string,
        score: row.score as number,
        created_at: row.created_at as string,
    }));
};

export const addPublicFigureComment = async (publicFigureId: string, content: string, imageUrl?: string): Promise<Comment> => {
    const newComment: Comment = {
        id: generateId(),
        public_figure_id: publicFigureId,
        content,
        image_url: imageUrl,
        is_verified: !imageUrl, // Auto-verify if no image
        created_at: new Date().toISOString(),
    };

    if (!isTursoConfigured()) return newComment;

    await turso.execute({
        sql: 'INSERT INTO comments (id, public_figure_id, content, image_url, is_verified, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        args: [newComment.id, newComment.public_figure_id || null, newComment.content, newComment.image_url || null, newComment.is_verified ? 1 : 0, newComment.created_at],
    });

    return newComment;
};

export const getPublicFigureComments = async (publicFigureId: string, includeUnverified = false): Promise<Comment[]> => {
    if (!isTursoConfigured()) return [];

    const sql = includeUnverified
        ? 'SELECT * FROM comments WHERE public_figure_id = ? ORDER BY created_at DESC'
        : 'SELECT * FROM comments WHERE public_figure_id = ? AND is_verified = 1 ORDER BY created_at DESC';

    const result = await turso.execute({ sql, args: [publicFigureId] });

    return result.rows.map(row => ({
        id: row.id as string,
        public_figure_id: row.public_figure_id as string,
        content: row.content as string,
        image_url: row.image_url as string | undefined,
        is_verified: Boolean(row.is_verified),
        created_at: row.created_at as string,
    }));
};
