// Turso Database Configuration
import { createClient } from '@libsql/client';

const url = import.meta.env.VITE_TURSO_DATABASE_URL;
const authToken = import.meta.env.VITE_TURSO_AUTH_TOKEN;

export const turso = createClient({
    url: url || 'file:local.db',
    authToken: authToken,
});

export const isTursoConfigured = () => {
    return !!(url && authToken);
};

// Initialize database schema
export const initializeDatabase = async () => {
    try {
        // Create institutions table
        await turso.execute(`
      CREATE TABLE IF NOT EXISTS institutions (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        acronym TEXT NOT NULL,
        description TEXT,
        category TEXT NOT NULL,
        logo_url TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // Create public_figures table
        await turso.execute(`
      CREATE TABLE IF NOT EXISTS public_figures (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        position TEXT NOT NULL,
        description TEXT,
        category TEXT NOT NULL,
        image_url TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // Create ratings table (supports both institutions and public figures)
        await turso.execute(`
      CREATE TABLE IF NOT EXISTS ratings (
        id TEXT PRIMARY KEY,
        institution_id TEXT,
        public_figure_id TEXT,
        score INTEGER NOT NULL CHECK(score >= 1 AND score <= 5),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // Create comments table with image support and verification
        await turso.execute(`
      CREATE TABLE IF NOT EXISTS comments (
        id TEXT PRIMARY KEY,
        institution_id TEXT,
        public_figure_id TEXT,
        content TEXT NOT NULL,
        image_url TEXT,
        is_verified INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // Create admins table
        await turso.execute(`
      CREATE TABLE IF NOT EXISTS admins (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

        console.log('✅ Database schema initialized successfully');
        return true;
    } catch (error) {
        console.error('❌ Failed to initialize database:', error);
        return false;
    }
};

// Seed initial data
export const seedInstitutions = async () => {
    const institutions = [
        { id: '1', name: 'Dewan Perwakilan Rakyat', acronym: 'DPR', description: 'Lembaga legislatif yang mewakili rakyat dalam pemerintahan Indonesia.', category: 'legislatif' },
        { id: '2', name: 'Komisi Pemberantasan Korupsi', acronym: 'KPK', description: 'Lembaga negara yang dibentuk untuk menangani kasus-kasus korupsi.', category: 'lembaga_negara' },
        { id: '3', name: 'Kementerian Keuangan', acronym: 'Kemenkeu', description: 'Kementerian yang bertugas menyelenggarakan urusan pemerintahan di bidang keuangan negara.', category: 'kementerian' },
        { id: '4', name: 'Mahkamah Konstitusi', acronym: 'MK', description: 'Lembaga tinggi negara pemegang kekuasaan kehakiman.', category: 'yudikatif' },
        { id: '5', name: 'Kementerian Pendidikan dan Kebudayaan', acronym: 'Kemdikbud', description: 'Kementerian yang bertugas di bidang pendidikan dan kebudayaan.', category: 'kementerian' },
        { id: '6', name: 'Pertamina', acronym: 'Pertamina', description: 'BUMN yang mengelola sektor minyak dan gas bumi Indonesia.', category: 'bumn' },
        { id: '7', name: 'Mahkamah Agung', acronym: 'MA', description: 'Lembaga tinggi negara pemegang kekuasaan kehakiman tertinggi.', category: 'yudikatif' },
        { id: '8', name: 'Kepolisian Republik Indonesia', acronym: 'POLRI', description: 'Kepolisian nasional Indonesia.', category: 'eksekutif' },
        { id: '9', name: 'Tentara Nasional Indonesia', acronym: 'TNI', description: 'Angkatan bersenjata Indonesia.', category: 'eksekutif' },
        { id: '10', name: 'Badan Pemeriksa Keuangan', acronym: 'BPK', description: 'Lembaga yang memeriksa pengelolaan keuangan negara.', category: 'lembaga_negara' },
        { id: '11', name: 'Kementerian Kesehatan', acronym: 'Kemenkes', description: 'Kementerian di bidang kesehatan.', category: 'kementerian' },
        { id: '12', name: 'Dewan Perwakilan Daerah', acronym: 'DPD', description: 'Lembaga perwakilan dari setiap provinsi.', category: 'legislatif' },
        // NEW: More BUMN
        { id: '13', name: 'PLN (Perusahaan Listrik Negara)', acronym: 'PLN', description: 'BUMN yang bertanggung jawab atas penyediaan listrik di Indonesia.', category: 'bumn' },
        { id: '14', name: 'Telkom Indonesia', acronym: 'Telkom', description: 'BUMN terbesar di bidang telekomunikasi Indonesia.', category: 'bumn' },
        { id: '15', name: 'Garuda Indonesia', acronym: 'Garuda', description: 'Maskapai penerbangan nasional Indonesia.', category: 'bumn' },
        { id: '16', name: 'Bank Mandiri', acronym: 'Mandiri', description: 'Bank BUMN terbesar di Indonesia.', category: 'bumn' },
        { id: '17', name: 'Bank Rakyat Indonesia', acronym: 'BRI', description: 'Bank BUMN fokus pada sektor UMKM dan mikro.', category: 'bumn' },
        // NEW: More Ministries
        { id: '18', name: 'Kementerian Perhubungan', acronym: 'Kemenhub', description: 'Kementerian yang mengelola sektor transportasi nasional.', category: 'kementerian' },
        { id: '19', name: 'Kementerian Sosial', acronym: 'Kemensos', description: 'Kementerian di bidang kesejahteraan sosial masyarakat.', category: 'kementerian' },
        { id: '20', name: 'Kementerian Pertanian', acronym: 'Kementan', description: 'Kementerian di bidang pertanian dan ketahanan pangan.', category: 'kementerian' },
        { id: '21', name: 'Kementerian Perindustrian', acronym: 'Kemenperin', description: 'Kementerian yang mengelola sektor industri nasional.', category: 'kementerian' },
        // NEW: More Agencies
        { id: '22', name: 'Ombudsman Republik Indonesia', acronym: 'ORI', description: 'Lembaga pengawas pelayanan publik yang diselenggarakan negara.', category: 'lembaga_negara' },
        { id: '23', name: 'Komnas HAM', acronym: 'Komnas HAM', description: 'Komisi Nasional Hak Asasi Manusia Indonesia.', category: 'lembaga_negara' },
        { id: '24', name: 'Otoritas Jasa Keuangan', acronym: 'OJK', description: 'Lembaga independen yang mengatur dan mengawasi sektor jasa keuangan.', category: 'lembaga_negara' },
        { id: '25', name: 'Badan Pengawas Obat dan Makanan', acronym: 'BPOM', description: 'Lembaga yang mengawasi peredaran obat dan makanan.', category: 'lembaga_negara' },
    ];

    try {
        const existing = await turso.execute('SELECT COUNT(*) as count FROM institutions');
        if ((existing.rows[0].count as number) > 0) {
            console.log('📦 Institutions already seeded, skipping...');
        } else {
            for (const inst of institutions) {
                await turso.execute({
                    sql: 'INSERT INTO institutions (id, name, acronym, description, category) VALUES (?, ?, ?, ?, ?)',
                    args: [inst.id, inst.name, inst.acronym, inst.description, inst.category],
                });
            }
            console.log('✅ Institutions seeded successfully');
        }
        return true;
    } catch (error) {
        console.error('❌ Failed to seed institutions:', error);
        return false;
    }
};

// Seed public figures
export const seedPublicFigures = async () => {
    const figures = [
        { id: 'pf1', name: 'Prabowo Subianto', position: 'Presiden RI', description: 'Presiden Republik Indonesia periode 2024-2029.', category: 'presiden' },
        { id: 'pf2', name: 'Gibran Rakabuming Raka', position: 'Wakil Presiden RI', description: 'Wakil Presiden Republik Indonesia periode 2024-2029.', category: 'presiden' },
        { id: 'pf3', name: 'Sri Mulyani Indrawati', position: 'Menteri Keuangan', description: 'Menteri Keuangan Republik Indonesia.', category: 'menteri' },
        { id: 'pf4', name: 'Erick Thohir', position: 'Menteri BUMN', description: 'Menteri Badan Usaha Milik Negara.', category: 'menteri' },
        { id: 'pf5', name: 'Puan Maharani', position: 'Ketua DPR RI', description: 'Ketua Dewan Perwakilan Rakyat Republik Indonesia.', category: 'anggota_dpr' },
        { id: 'pf6', name: 'Anies Baswedan', position: 'Politisi', description: 'Mantan Gubernur DKI Jakarta.', category: 'pejabat' },
        { id: 'pf7', name: 'Ganjar Pranowo', position: 'Politisi', description: 'Mantan Gubernur Jawa Tengah.', category: 'gubernur' },
        { id: 'pf8', name: 'Ridwan Kamil', position: 'Politisi', description: 'Mantan Gubernur Jawa Barat.', category: 'gubernur' },
        // NEW: More Menteri
        { id: 'pf9', name: 'Luhut Binsar Pandjaitan', position: 'Menteri Marves', description: 'Menteri Koordinator Bidang Kemaritiman dan Investasi.', category: 'menteri' },
        { id: 'pf10', name: 'Airlangga Hartarto', position: 'Menteri Perekonomian', description: 'Menteri Koordinator Bidang Perekonomian.', category: 'menteri' },
        { id: 'pf11', name: 'Basuki Hadimuljono', position: 'Menteri PUPR', description: 'Menteri Pekerjaan Umum dan Perumahan Rakyat.', category: 'menteri' },
        { id: 'pf12', name: 'Retno Marsudi', position: 'Menteri Luar Negeri', description: 'Menteri Luar Negeri Republik Indonesia.', category: 'menteri' },
        // NEW: More Politicians
        { id: 'pf13', name: 'Megawati Soekarnoputri', position: 'Ketua Umum PDI-P', description: 'Presiden ke-5 RI dan Ketua Umum PDI Perjuangan.', category: 'pejabat' },
        { id: 'pf14', name: 'Surya Paloh', position: 'Ketua Umum NasDem', description: 'Ketua Umum Partai NasDem.', category: 'pejabat' },
        { id: 'pf15', name: 'Muhaimin Iskandar', position: 'Ketua Umum PKB', description: 'Ketua Umum Partai Kebangkitan Bangsa.', category: 'anggota_dpr' },
        // NEW: Active Governors
        { id: 'pf16', name: 'Djarot Saiful Hidayat', position: 'Gubernur Sumut', description: 'Gubernur Sumatera Utara.', category: 'gubernur' },
        { id: 'pf17', name: 'Khofifah Indar Parawansa', position: 'Gubernur Jatim', description: 'Gubernur Jawa Timur.', category: 'gubernur' },
        { id: 'pf18', name: 'I Wayan Koster', position: 'Gubernur Bali', description: 'Gubernur Bali.', category: 'gubernur' },
    ];

    try {
        const existing = await turso.execute('SELECT COUNT(*) as count FROM public_figures');
        if ((existing.rows[0].count as number) > 0) {
            console.log('📦 Public figures already seeded, skipping...');
        } else {
            for (const fig of figures) {
                await turso.execute({
                    sql: 'INSERT INTO public_figures (id, name, position, description, category) VALUES (?, ?, ?, ?, ?)',
                    args: [fig.id, fig.name, fig.position, fig.description, fig.category],
                });
            }
            console.log('✅ Public figures seeded successfully');
        }
        return true;
    } catch (error) {
        console.error('❌ Failed to seed public figures:', error);
        return false;
    }
};

// Seed admin user
export const seedAdmin = async () => {
    try {
        const existing = await turso.execute('SELECT COUNT(*) as count FROM admins');
        if ((existing.rows[0].count as number) > 0) {
            console.log('📦 Admin already exists, skipping...');
        } else {
            // Simple hash for demo (in production use bcrypt)
            const passwordHash = btoa('SHADOWofsetiawan164');
            await turso.execute({
                sql: 'INSERT INTO admins (id, username, password_hash) VALUES (?, ?, ?)',
                args: ['admin1', 'eng', passwordHash],
            });
            console.log('✅ Admin seeded successfully');
        }
        return true;
    } catch (error) {
        console.error('❌ Failed to seed admin:', error);
        return false;
    }
};

export default turso;
