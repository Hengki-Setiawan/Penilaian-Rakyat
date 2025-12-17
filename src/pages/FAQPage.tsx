import { useState } from 'react';
import { ChevronDown, HelpCircle, Shield, Eye, MessageSquare, Star } from 'lucide-react';

interface FAQItem {
    question: string;
    answer: string;
    icon: React.ReactNode;
}

const faqData: FAQItem[] = [
    {
        question: 'Apa itu Penilaian Rakyat?',
        answer: 'Penilaian Rakyat adalah platform satire untuk menyuarakan pendapat masyarakat tentang kinerja lembaga pemerintahan dan tokoh publik Indonesia. Website ini dibuat untuk tujuan hiburan dan kritik sosial.',
        icon: <HelpCircle size={20} />,
    },
    {
        question: 'Apakah identitas saya aman saat memberikan rating?',
        answer: 'Ya, semua rating dan komentar bersifat 100% anonim. Kami tidak menyimpan data pribadi seperti nama, email, atau alamat IP. Kebebasan berpendapat Anda adalah prioritas kami.',
        icon: <Shield size={20} />,
    },
    {
        question: 'Bagaimana cara memberikan rating?',
        answer: 'Pilih lembaga atau tokoh publik yang ingin Anda nilai, lalu klik bintang 1-5 sesuai penilaian Anda. Anda juga bisa menambahkan komentar untuk memberikan kritik atau saran yang lebih detail.',
        icon: <Star size={20} />,
    },
    {
        question: 'Kenapa komentar saya tidak langsung muncul?',
        answer: 'Komentar yang menyertakan gambar memerlukan verifikasi admin terlebih dahulu untuk mencegah konten yang tidak pantas. Komentar teks biasa akan langsung tampil.',
        icon: <MessageSquare size={20} />,
    },
    {
        question: 'Apakah data rating ini resmi dari pemerintah?',
        answer: 'TIDAK. Website ini adalah parodi satire dan tidak berafiliasi dengan pemerintah manapun. Data rating berasal dari suara pengunjung website, bukan survei resmi.',
        icon: <Eye size={20} />,
    },
    {
        question: 'Apakah saya bisa melaporkan komentar yang tidak pantas?',
        answer: 'Saat ini fitur laporan belum tersedia. Namun, semua komentar dengan gambar akan diverifikasi oleh admin sebelum ditampilkan untuk menjaga kualitas diskusi.',
        icon: <Shield size={20} />,
    },
    {
        question: 'Bagaimana rating dihitung?',
        answer: 'Rating adalah rata-rata dari semua suara yang masuk. Setiap pengunjung dapat memberikan satu rating per lembaga/tokoh. Tidak ada pembobotan khusus.',
        icon: <Star size={20} />,
    },
    {
        question: 'Apakah website ini legal?',
        answer: 'Website ini dilindungi oleh kebebasan berekspresi dan bersifat satire. Kami tidak menyebarkan hoax atau fitnah, hanya menyediakan platform untuk opini publik.',
        icon: <HelpCircle size={20} />,
    },
];

const FAQPage = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const toggleItem = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div className="faq-page">
            <section className="page-hero">
                <div className="container">
                    <div className="hero-icon"><HelpCircle size={48} /></div>
                    <h1>Pertanyaan yang Sering Diajukan</h1>
                    <p>Temukan jawaban untuk pertanyaan umum tentang Penilaian Rakyat</p>
                </div>
            </section>

            <section className="faq-content">
                <div className="container">
                    <div className="faq-list">
                        {faqData.map((item, index) => (
                            <div
                                key={index}
                                className={`faq-item ${openIndex === index ? 'open' : ''}`}
                            >
                                <button
                                    className="faq-question"
                                    onClick={() => toggleItem(index)}
                                >
                                    <div className="question-left">
                                        <span className="question-icon">{item.icon}</span>
                                        <span>{item.question}</span>
                                    </div>
                                    <ChevronDown size={20} className="chevron" />
                                </button>
                                <div className="faq-answer">
                                    <p>{item.answer}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="faq-footer">
                        <h3>Masih punya pertanyaan?</h3>
                        <p>Hubungi kami melalui email di <a href="mailto:info@penilaianrakyat.id">info@penilaianrakyat.id</a></p>
                    </div>
                </div>
            </section>

            <style>{`
        .faq-page { min-height: 100vh; }
        .page-hero { background: linear-gradient(135deg, var(--primary-600), var(--primary-800)); color: white; padding: var(--space-12) 0; text-align: center; }
        .hero-icon { margin-bottom: var(--space-4); opacity: 0.9; }
        .page-hero h1 { font-family: var(--font-serif); font-size: var(--text-4xl); margin-bottom: var(--space-2); color: white; }
        .page-hero p { opacity: 0.9; font-size: var(--text-lg); }
        
        .faq-content { padding: var(--space-12) 0; }
        .faq-list { max-width: 800px; margin: 0 auto; display: flex; flex-direction: column; gap: var(--space-4); }
        
        .faq-item { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-xl); overflow: hidden; transition: all 0.2s; }
        .faq-item:hover { box-shadow: var(--shadow-md); }
        .faq-item.open { border-color: var(--primary-300); }
        
        .faq-question { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: var(--space-5); background: none; border: none; cursor: pointer; text-align: left; font-size: var(--text-base); font-weight: 500; color: var(--text-primary); }
        .question-left { display: flex; align-items: center; gap: var(--space-3); }
        .question-icon { color: var(--primary-600); }
        .chevron { color: var(--text-tertiary); transition: transform 0.3s; }
        .faq-item.open .chevron { transform: rotate(180deg); }
        
        .faq-answer { max-height: 0; overflow: hidden; transition: max-height 0.3s ease, padding 0.3s ease; }
        .faq-item.open .faq-answer { max-height: 300px; padding: 0 var(--space-5) var(--space-5); }
        .faq-answer p { color: var(--text-secondary); line-height: 1.7; margin: 0; padding-left: calc(20px + var(--space-3)); }
        
        .faq-footer { text-align: center; margin-top: var(--space-12); padding: var(--space-8); background: var(--neutral-50); border-radius: var(--radius-xl); }
        .faq-footer h3 { margin-bottom: var(--space-2); }
        .faq-footer a { color: var(--primary-600); }
        
        @media (max-width: 768px) {
          .page-hero h1 { font-size: var(--text-2xl); }
          .faq-question { font-size: var(--text-sm); padding: var(--space-4); }
        }
      `}</style>
        </div>
    );
};

export default FAQPage;
