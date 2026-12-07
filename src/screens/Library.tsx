import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { BookOpen, Search } from 'lucide-react';
import { db } from '../utils/firebase'; // <-- adjust to where your firebase.ts lives
import AuthGate from '../components/authSheet';
import { useAuthStore } from '../components/state';

export type Book = {
    id: string;
    title: string;
    author?: string;
    subject?: string;
    level: 'O level' | 'A level';
    category: 'Sciences' | 'Arts';
    coverUrl?: string;
    pdfUrl: string;
};

const LEVELS = ['All', 'O level', 'A level'] as const;
const CATEGORIES = ['All', 'Sciences', 'Arts'] as const;

const chipBase =
    'shrink-0 h-8 px-3.5 rounded-full text-[13px] font-medium border transition-colors duration-150';
const chipOn =
    'bg-violet-600 border-violet-600 text-white';
const chipOff =
    'border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/[0.04] dark:hover:bg-white/5';

const Chip = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
    <button type="button" onClick={onClick} aria-pressed={active} className={`${chipBase} ${active ? chipOn : chipOff}`}>
        {label}
    </button>
);

const BookCard = ({ book, onOpen }: { book: Book; onOpen: () => void }) => (
    <button
        type="button"
        onClick={onOpen}
        className="group flex h-full min-w-0 flex-col text-left focus:outline-none"
    >
        <div className="relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-xl bg-[#F7F6F2] dark:bg-[#121214] border border-black/5 dark:border-white/10 shadow-sm group-hover:shadow-md group-focus-visible:ring-2 ring-violet-500 transition-shadow">
            {book.coverUrl ? (
                <img
                    src={book.coverUrl}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                />
            ) : (
                <div className="absolute inset-0 flex flex-col justify-between gap-3 p-3.5 sm:p-4 bg-gradient-to-br from-violet-100 to-blue-100 dark:from-violet-950 dark:to-blue-950">
                    <BookOpen size={20} className="shrink-0 text-violet-600 dark:text-violet-300" />
                    <span className="min-h-0 text-[14px] sm:text-[15px] font-semibold leading-snug text-gray-900 dark:text-white line-clamp-3 break-words">
                        {book.title}
                    </span>
                </div>
            )}
        </div>
        <div className="mt-2.5 min-w-0 px-0.5">
            <div className="h-[2.75em] text-[14px] font-medium leading-snug text-gray-900 dark:text-white line-clamp-2 break-words">
                {book.title}
            </div>
            <div className="mt-0.5 text-[12.5px] text-gray-500 dark:text-gray-400 truncate">
                {[book.subject, book.level].filter(Boolean).join(' · ')}
            </div>
        </div>
    </button>
);

const Library = () => {
    const navigate = useNavigate();
    const { user, fetchUser } = useAuthStore();
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [level, setLevel] = useState<(typeof LEVELS)[number]>('All');
    const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
    const [search, setSearch] = useState('');

    // Same pattern as ChatScreen. Remove if you already call fetchUser higher up.
    useEffect(() => {
        const unsubscribe = fetchUser();
        return () => unsubscribe();
    }, [fetchUser]);

    useEffect(() => {
        (async () => {
            try {
                const snap = await getDocs(query(collection(db, 'books'), orderBy('title')));
                setBooks(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Book, 'id'>) })));
            } catch (e) {
                console.error(e);
                setError("Couldn't load the library. Check your connection and try again.");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    // Guests see the sign-in gate instead of opening the book
    const openBook = (id: string) => {
        if (!user) {
            setIsAuthOpen(true);
            return;
        }
        navigate(`/library/${id}`);
    };

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return books.filter(
            (b) =>
                (level === 'All' || b.level === level) &&
                (category === 'All' || b.category === category) &&
                (!q || `${b.title} ${b.author ?? ''} ${b.subject ?? ''}`.toLowerCase().includes(q)),
        );
    }, [books, level, category, search]);

    return (
        <div className="h-full overflow-y-auto">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-2 md:pt-8 pb-10">
                <p className="text-[14px] text-gray-500 dark:text-gray-400">Pick a book and read it right here.</p>

                {/* Search */}
                <div className="relative mt-5 max-w-md">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search title, author or subject"
                        className="w-full h-10 pl-9 pr-3 rounded-xl text-[14px] bg-[#F7F6F2] dark:bg-[#121214] border border-black/5 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 ring-violet-500"
                    />
                </div>

                {/* Filters: scroll sideways on phones, wrap on larger screens */}
                <div className="mt-4 flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto sm:overflow-visible -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {LEVELS.map((l) => (
                        <Chip key={l} label={l === 'All' ? 'All levels' : l} active={level === l} onClick={() => setLevel(l)} />
                    ))}
                    <span className="shrink-0 w-px h-5 bg-black/10 dark:bg-white/10 mx-1" aria-hidden="true" />
                    {CATEGORIES.map((c) => (
                        <Chip key={c} label={c === 'All' ? 'All subjects' : c} active={category === c} onClick={() => setCategory(c)} />
                    ))}
                </div>

                {/* Content */}
                <div className="mt-6">
                    {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-7">
                            {Array.from({ length: 10 }).map((_, i) => (
                                <div key={i} className="aspect-[3/4] rounded-xl bg-black/[0.05] dark:bg-white/5 animate-pulse" />
                            ))}
                        </div>
                    ) : error ? (
                        <p className="text-[14px] text-red-600 dark:text-red-400">{error}</p>
                    ) : filtered.length === 0 ? (
                        <p className="text-[14px] text-gray-500 dark:text-gray-400">
                            No books match these filters. Try clearing a filter or the search.
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-7">
                            {filtered.map((b) => (
                                <BookCard key={b.id} book={b} onOpen={() => openBook(b.id)} />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
        </div>
    );
};

export default Library;
