import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { BookOpen, ChevronLeft, ChevronRight, Lock, Search } from 'lucide-react';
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

// Books per page: 15 on large screens (3 rows of 5), otherwise 12 (even in 2, 3 and 4 columns)
const LARGE_SCREEN = '(min-width: 1280px)'; // Tailwind's xl, where the grid has 5 columns
const getPageSize = () => (window.matchMedia(LARGE_SCREEN).matches ? 15 : 12);

const usePageSize = () => {
    const [pageSize, setPageSize] = useState(getPageSize);

    useEffect(() => {
        const media = window.matchMedia(LARGE_SCREEN);
        const update = () => setPageSize(getPageSize());
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);

    return pageSize;
};

// Turns a Firebase error code into a message the reader can act on
const libraryErrorMessage = (code?: string) => {
    switch (code) {
        case 'permission-denied':
            return "The library isn't available right now. Please try again later or contact support.";
        case 'unavailable':
        case 'deadline-exceeded':
            return "Can't reach the server. Check your internet connection and try again.";
        case 'failed-precondition':
            return 'The library is being set up. Please try again in a few minutes.';
        case 'resource-exhausted':
            return 'The library is very busy right now. Please try again shortly.';
        default:
            return "Something went wrong while loading the library. Please try again.";
    }
};

// Page numbers to show, with '…' where pages are skipped, e.g. 1 … 4 5 6 … 12
const getPageItems = (current: number, total: number): (number | '…')[] => {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const items: (number | '…')[] = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    if (start > 2) items.push('…');
    for (let n = start; n <= end; n++) items.push(n);
    if (end < total - 1) items.push('…');
    items.push(total);
    return items;
};

const LEVELS = ['All', 'O level', 'A level'] as const;
const CATEGORIES = ['All', 'Sciences', 'Arts'] as const;

const chipBase =
    'shrink-0 h-8 px-3.5 rounded-full text-[13px] font-medium border transition-colors duration-150';
const chipOn =
    'bg-black border-black text-white dark:bg-white dark:border-white dark:text-black';
const chipOff =
    'border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/[0.04] dark:hover:bg-white/5';

const Chip = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
    <button type="button" onClick={onClick} aria-pressed={active} className={`${chipBase} ${active ? chipOn : chipOff}`}>
        {label}
    </button>
);

const pageBtnBase =
    'h-9 min-w-9 px-2 rounded-xl text-[13px] font-medium border transition-colors duration-150 flex items-center justify-center focus:outline-none focus-visible:ring-2 ring-black dark:ring-white';

const BookCard = ({ book, onOpen }: { book: Book; onOpen: () => void }) => (
    <button
        type="button"
        onClick={onOpen}
        className="group flex h-full min-w-0 flex-col text-left focus:outline-none"
    >
        <div className="relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-xl bg-[#F7F6F2] dark:bg-[#121214] border border-black/5 dark:border-white/10 shadow-sm group-hover:shadow-md group-focus-visible:ring-2 ring-black dark:ring-white transition-shadow">
            {book.coverUrl ? (
                <img
                    src={book.coverUrl}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                />
            ) : (
                <div className="absolute inset-0 flex flex-col justify-between gap-3 p-3.5 sm:p-4 bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-neutral-800 dark:to-neutral-900">
                    <BookOpen size={20} className="shrink-0 text-black dark:text-white" />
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
    const scrollRef = useRef<HTMLDivElement>(null);
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [needsSignIn, setNeedsSignIn] = useState(false);
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const { user, fetchUser } = useAuthStore();
    const [level, setLevel] = useState<(typeof LEVELS)[number]>('All');
    const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const pageSize = usePageSize();

    // Keep auth state fresh. Remove if you already call fetchUser higher up.
    useEffect(() => {
        const unsubscribe = fetchUser();
        return () => unsubscribe();
    }, [fetchUser]);

    // Load books; reload when the user signs in or out
    const uid = user?.uid;
    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            setError('');
            setNeedsSignIn(false);
            try {
                const snap = await getDocs(query(collection(db, 'books'), orderBy('title')));
                if (cancelled) return;
                setBooks(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Book, 'id'>) })));
            } catch (e: any) {
                if (cancelled) return;
                console.error(e);
                if (e?.code === 'permission-denied') {
                    // Rules require login to read the library: ask the guest to sign in
                    setNeedsSignIn(true);
                } else {
                    setError(libraryErrorMessage(e?.code));
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [uid]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return books.filter(
            (b) =>
                (level === 'All' || b.level === level) &&
                (category === 'All' || b.category === category) &&
                (!q || `${b.title} ${b.author ?? ''} ${b.subject ?? ''}`.toLowerCase().includes(q)),
        );
    }, [books, level, category, search]);

    // Go back to page 1 whenever the filters or search change
    useEffect(() => {
        setPage(1);
    }, [level, category, search]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pageBooks = useMemo(
        () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
        [filtered, safePage, pageSize],
    );

    const goToPage = (next: number) => {
        setPage(Math.min(Math.max(next, 1), totalPages));
        scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div ref={scrollRef} className="h-full overflow-y-auto">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-2 md:pt-8 pb-10">
                <p className="text-[14px] text-gray-500 dark:text-gray-400">Pick a book and read it right here.</p>

                {/* Search */}
                <div className="relative mt-5 max-w-md">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search title, author or subject"
                        className="w-full h-10 pl-9 pr-3 rounded-xl text-[14px] bg-[#F7F6F2] dark:bg-[#121214] border border-black/5 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 ring-black dark:ring-white"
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
                            {Array.from({ length: pageSize }).map((_, i) => (
                                <div key={i} className="aspect-[3/4] rounded-xl bg-black/[0.05] dark:bg-white/5 animate-pulse" />
                            ))}
                        </div>
                    ) : needsSignIn ? (
                        <div className="flex flex-col items-center gap-3 py-16 text-center">
                            <Lock size={28} className="text-black dark:text-white" />
                            <p className="text-[15px] font-medium text-gray-900 dark:text-white">Sign in to browse the library</p>
                            <p className="max-w-xs text-[14px] text-gray-500 dark:text-gray-400">
                                Create a free account or sign in to see and read all the books.
                            </p>
                            <button
                                type="button"
                                onClick={() => setIsAuthOpen(true)}
                                className="h-10 px-5 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-[14px] font-medium transition-colors"
                            >
                                Sign in
                            </button>
                        </div>
                    ) : error ? (
                        <p className="text-[14px] text-red-600 dark:text-red-400">{error}</p>
                    ) : filtered.length === 0 ? (
                        <p className="text-[14px] text-gray-500 dark:text-gray-400">
                            No books match these filters. Try clearing a filter or the search.
                        </p>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-7">
                                {pageBooks.map((b) => (
                                    <BookCard key={b.id} book={b} onOpen={() => navigate(`/library/${b.id}`)} />
                                ))}
                            </div>

                            {/* Pagination: only shown when there is more than one page */}
                            {totalPages > 1 && (
                                <nav aria-label="Library pages" className="mt-8 flex flex-col items-center gap-2">
                                    <div className="flex items-center justify-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => goToPage(safePage - 1)}
                                            disabled={safePage === 1}
                                            aria-label="Previous page"
                                            className={`${pageBtnBase} border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/[0.04] dark:hover:bg-white/5 disabled:opacity-40 disabled:pointer-events-none`}
                                        >
                                            <ChevronLeft size={16} aria-hidden="true" />
                                        </button>

                                        {getPageItems(safePage, totalPages).map((item, i) =>
                                            item === '…' ? (
                                                <span key={`gap-${i}`} className="px-1 text-gray-400" aria-hidden="true">
                                                    …
                                                </span>
                                            ) : (
                                                <button
                                                    key={item}
                                                    type="button"
                                                    onClick={() => goToPage(item)}
                                                    aria-label={`Page ${item}`}
                                                    aria-current={item === safePage ? 'page' : undefined}
                                                    className={`${pageBtnBase} ${
                                                        item === safePage
                                                            ? 'bg-black border-black text-white dark:bg-white dark:border-white dark:text-black'
                                                            : 'border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/[0.04] dark:hover:bg-white/5'
                                                    }`}
                                                >
                                                    {item}
                                                </button>
                                            ),
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => goToPage(safePage + 1)}
                                            disabled={safePage === totalPages}
                                            aria-label="Next page"
                                            className={`${pageBtnBase} border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/[0.04] dark:hover:bg-white/5 disabled:opacity-40 disabled:pointer-events-none`}
                                        >
                                            <ChevronRight size={16} aria-hidden="true" />
                                        </button>
                                    </div>
                                    <p className="text-[12.5px] text-gray-500 dark:text-gray-400">
                                        Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of {filtered.length} books
                                    </p>
                                </nav>
                            )}
                        </>
                    )}
                </div>
            </div>

            <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
        </div>
    );
};

export default Library;
