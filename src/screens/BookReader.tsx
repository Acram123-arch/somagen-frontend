import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/TextLayer.css';
import {
    ArrowLeft,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    FileText,
    Lock,
    Minus,
    Plus,
    Rows2,
    Search,
    X,
} from 'lucide-react';
import { db } from '../utils/firebase'; // <-- adjust to where your firebase.ts lives
import AuthGate from '../components/authSheet';
import BookOpeningLoader from '../components/BookOpeningLoader';
import EpubReader from '../components/EpubReader';
import { useAuthStore } from '../components/state';
import type { Book } from './Library';

// Vite-friendly worker setup (pdfjs-dist is installed with react-pdf)
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

type ScrollMode = 'scroll' | 'single';

const iconBtn =
    'h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-700 dark:text-gray-200 hover:bg-black/[0.05] dark:hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors focus:outline-none focus-visible:ring-2 ring-black dark:ring-white';

// New key (v2) so users with an old saved preference also get single page as the default
const MODE_STORAGE_KEY = 'reader-scroll-mode-v2';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const BookReader = () => {
    const { bookId } = useParams();
    const navigate = useNavigate();
    const { user, fetchUser } = useAuthStore();
    const [isAuthOpen, setIsAuthOpen] = useState(false);

    const [book, setBook] = useState<Book | null>(null);
    const [error, setError] = useState('');
    const [ready, setReady] = useState(false); // true once the first page is drawn
    const [pdfDoc, setPdfDoc] = useState<pdfjs.PDFDocumentProxy | null>(null);
    const [numPages, setNumPages] = useState(0);
    const [page, setPage] = useState(1);
    const [pageInput, setPageInput] = useState('1');
    const [zoom, setZoom] = useState(1);
    const [boxWidth, setBoxWidth] = useState(0);
    // Single page is the default; vertical scroll is the alternative
    const [scrollMode, setScrollMode] = useState<ScrollMode>(() => {
        try {
            return localStorage.getItem(MODE_STORAGE_KEY) === 'scroll' ? 'scroll' : 'single';
        } catch {
            return 'single';
        }
    });

    // Search state
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTerm, setActiveTerm] = useState('');
    const [matchingPages, setMatchingPages] = useState<number[]>([]);
    const [matchIndex, setMatchIndex] = useState(-1);
    const [isSearching, setIsSearching] = useState(false);

    const boxRef = useRef<HTMLDivElement>(null);
    const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});
    const initialScrollDoneRef = useRef(false);
    const searchRunIdRef = useRef(0);
    const storageKey = `reader-page:${bookId}`;

    // Show the loader again when a different book is opened
    useEffect(() => setReady(false), [bookId]);

    // Keep the auth state fresh (same pattern as ChatScreen). Remove if called higher up.
    useEffect(() => {
        const unsubscribe = fetchUser();
        return () => unsubscribe();
    }, [fetchUser]);

    // Open the sign-in sheet right away for guests who land here directly
    useEffect(() => {
        if (!user) setIsAuthOpen(true);
        else setIsAuthOpen(false);
    }, [user]);

    // Persist scroll vs. single-page preference
    useEffect(() => {
        // The EPUB reader saves this preference itself
        if (book && /\.epub($|\?)/i.test(book.pdfUrl)) return;
        try {
            localStorage.setItem(MODE_STORAGE_KEY, scrollMode);
        } catch { /* storage unavailable */ }
    }, [scrollMode, book]);

    // Load book metadata (only once signed in, so guests never receive the file link)
    const uid = user?.uid;
    useEffect(() => {
        if (!bookId || !uid) return;
        (async () => {
            try {
                const snap = await getDoc(doc(db, 'books', bookId));
                if (!snap.exists()) return setError('This book is no longer available.');
                setBook({ id: snap.id, ...(snap.data() as Omit<Book, 'id'>) });
            } catch (e) {
                console.error(e);
                setError("Couldn't open this book. Check your connection and try again.");
            }
        })();
    }, [bookId, uid]);

    // Resume where the reader stopped
    useEffect(() => {
        initialScrollDoneRef.current = false;
        try {
            const saved = Number(localStorage.getItem(storageKey));
            if (saved > 0) {
                setPage(saved);
                setPageInput(String(saved));
            }
        } catch { /* storage unavailable */ }
    }, [storageKey]);

    useEffect(() => {
        try { localStorage.setItem(storageKey, String(page)); } catch { /* ignore */ }
        setPageInput(String(page));
    }, [page, storageKey]);

    // Fit the page to the available width (phones and desktops)
    useEffect(() => {
        const el = boxRef.current;
        if (!el) return;
        const ro = new ResizeObserver(() => setBoxWidth(el.clientWidth));
        ro.observe(el);
        setBoxWidth(el.clientWidth);
        return () => ro.disconnect();
    }, [book]);

    // Track visible page while scrolling in continuous scroll mode
    useEffect(() => {
        if (scrollMode !== 'scroll') return;
        const container = boxRef.current;
        if (!container || numPages === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (!initialScrollDoneRef.current) return;

                let bestPage = -1;
                let maxRatio = 0;

                entries.forEach((entry) => {
                    if (entry.isIntersecting && entry.intersectionRatio > maxRatio) {
                        maxRatio = entry.intersectionRatio;
                        bestPage = Number(entry.target.getAttribute('data-page-number'));
                    }
                });

                if (bestPage > 0) {
                    setPage(bestPage);
                }
            },
            {
                root: container,
                rootMargin: '-20% 0px -20% 0px',
                threshold: [0.1, 0.25, 0.5, 0.75],
            },
        );

        Object.values(pageRefs.current).forEach((el) => {
            if (el) observer.observe(el);
        });

        return () => observer.disconnect();
    }, [numPages, scrollMode]);

    // When switching back into continuous scroll mode, jump to the active page
    const handleToggleMode = useCallback(() => {
        setScrollMode((prev) => {
            const next: ScrollMode = prev === 'scroll' ? 'single' : 'scroll';
            if (next === 'scroll') {
                initialScrollDoneRef.current = false;
                requestAnimationFrame(() => {
                    pageRefs.current[page]?.scrollIntoView({ block: 'start' });
                    initialScrollDoneRef.current = true;
                });
            } else {
                boxRef.current?.scrollTo({ top: 0 });
            }
            return next;
        });
    }, [page]);

    const goToPage = useCallback(
        (target: number, smooth = false) => {
            const maxPage = numPages || 1;
            const clamped = Math.min(Math.max(1, Math.round(target)), maxPage);
            setPage(clamped);
            setPageInput(String(clamped));

            if (scrollMode === 'scroll') {
                pageRefs.current[clamped]?.scrollIntoView({
                    behavior: smooth ? 'smooth' : 'auto',
                    block: 'start',
                });
            } else {
                boxRef.current?.scrollTo({ top: 0 });
            }
        },
        [numPages, scrollMode],
    );

    const go = useCallback(
        (delta: number) => {
            goToPage(page + delta, true);
        },
        [goToPage, page],
    );

    // Search across all pages in the PDF
    const runSearch = useCallback(
        async (rawQuery: string) => {
            const trimmed = rawQuery.trim();
            const runId = ++searchRunIdRef.current;

            if (!pdfDoc || !trimmed) {
                setActiveTerm('');
                setMatchingPages([]);
                setMatchIndex(-1);
                setIsSearching(false);
                return;
            }

            setIsSearching(true);
            setActiveTerm(trimmed);
            const needle = trimmed.toLowerCase();
            const found: number[] = [];

            try {
                for (let p = 1; p <= pdfDoc.numPages; p++) {
                    if (searchRunIdRef.current !== runId) return;
                    const pdfPage = await pdfDoc.getPage(p);
                    const textContent = await pdfPage.getTextContent();
                    const pageText = textContent.items
                        .map((item) => ('str' in item ? item.str : ''))
                        .join(' ')
                        .replace(/\s+/g, ' ')
                        .toLowerCase();

                    if (pageText.includes(needle)) {
                        found.push(p);
                    }
                }

                if (searchRunIdRef.current !== runId) return;
                setMatchingPages(found);
                if (found.length > 0) {
                    setMatchIndex(0);
                    goToPage(found[0], true);
                } else {
                    setMatchIndex(-1);
                }
            } catch (e) {
                console.error('PDF search failed:', e);
            } finally {
                if (searchRunIdRef.current === runId) {
                    setIsSearching(false);
                }
            }
        },
        [goToPage, pdfDoc],
    );

    const jumpToMatch = useCallback(
        (delta: number) => {
            if (matchingPages.length === 0) return;
            const nextIdx = (matchIndex + delta + matchingPages.length) % matchingPages.length;
            setMatchIndex(nextIdx);
            goToPage(matchingPages[nextIdx], true);
        },
        [goToPage, matchIndex, matchingPages],
    );

    const clearSearch = useCallback(() => {
        searchRunIdRef.current++;
        setSearchQuery('');
        setActiveTerm('');
        setMatchingPages([]);
        setMatchIndex(-1);
        setIsSearching(false);
    }, []);

    // Highlight matching text on rendered pages
    const customTextRenderer = useCallback(
        ({ str }: { str: string }) => {
            const term = activeTerm.trim();
            if (!term) return str;
            const regex = new RegExp(`(${escapeRegExp(term)})`, 'gi');
            return str.replace(
                regex,
                '<mark class="rounded bg-amber-300/80 px-0.5 text-inherit">$1</mark>',
            );
        },
        [activeTerm],
    );

    // Arrow keys
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement) return;
            if (e.key === 'ArrowRight') go(1);
            if (e.key === 'ArrowLeft') go(-1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [go]);

    const pageWidth = Math.max(220, Math.min(boxWidth - 24, 900)) * zoom;
    const isScroll = scrollMode === 'scroll';

    // Guests: show a sign-in prompt instead of the reader
    if (!user) {
        return (
            <div className="h-full flex flex-col min-h-0">
                <div className="shrink-0 flex items-center gap-1 px-2 sm:px-4 h-12 border-b border-black/5 dark:border-white/10 bg-white dark:bg-[#09090b]">
                    <button onClick={() => navigate('/library')} className={iconBtn} aria-label="Back to library">
                        <ArrowLeft size={18} />
                    </button>
                </div>
                <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-6 text-center bg-[#F7F6F2] dark:bg-[#121214]">
                    <Lock size={28} className="text-black dark:text-white" />
                    <p className="text-[15px] font-medium text-gray-900 dark:text-white">Sign in to read this book</p>
                    <button
                        type="button"
                        onClick={() => setIsAuthOpen(true)}
                        className="h-10 px-5 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-[14px] font-medium transition-colors"
                    >
                        Sign in
                    </button>
                </div>
                <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
            </div>
        );
    }

    // EPUB books get their own reader
    if (book && book.id === bookId && /\.epub($|\?)/i.test(book.pdfUrl)) {
        return (
            <EpubReader
                key={book.id}
                bookId={book.id}
                title={book.title}
                url={book.pdfUrl}
                onBack={() => navigate('/library')}
            />
        );
    }

    return (
        <div className="h-full flex flex-col min-h-0">
            {/* Toolbar */}
            <div className="shrink-0 flex items-center gap-1 px-2 sm:px-4 h-12 border-b border-black/5 dark:border-white/10 bg-white dark:bg-[#09090b]">
                <button onClick={() => navigate('/library')} className={iconBtn} aria-label="Back to library">
                    <ArrowLeft size={18} />
                </button>
                <div className="flex-1 min-w-0 px-1">
                    <div className="truncate text-[14px] font-medium text-gray-900 dark:text-white">{book?.title ?? ''}</div>
                </div>

                <button
                    type="button"
                    onClick={handleToggleMode}
                    className={iconBtn}
                    aria-label={isScroll ? 'Switch to single page view' : 'Switch to continuous scroll'}
                    title={isScroll ? 'Continuous scroll (click for single page)' : 'Single page (click for continuous scroll)'}
                >
                    {isScroll ? <Rows2 size={17} /> : <FileText size={17} />}
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setSearchOpen((prev) => {
                            if (prev) clearSearch();
                            return !prev;
                        });
                    }}
                    className={iconBtn}
                    aria-label="Search document"
                >
                    <Search size={17} />
                </button>

                <button onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} className={`${iconBtn} hidden sm:inline-flex`} aria-label="Zoom out">
                    <Minus size={16} />
                </button>
                <button onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))} className={`${iconBtn} hidden sm:inline-flex`} aria-label="Zoom in">
                    <Plus size={16} />
                </button>

                <button onClick={() => go(-1)} disabled={page <= 1} className={iconBtn} aria-label="Previous page">
                    <ChevronLeft size={18} />
                </button>

                {/* Jump to page input */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        const parsed = Number(pageInput);
                        if (!Number.isNaN(parsed)) goToPage(parsed, true);
                    }}
                    className="inline-flex items-center gap-1 text-[13px] tabular-nums text-gray-600 dark:text-gray-300"
                >
                    <input
                        type="number"
                        min={1}
                        max={numPages || undefined}
                        value={pageInput}
                        onChange={(e) => setPageInput(e.target.value)}
                        onBlur={() => setPageInput(String(page))}
                        aria-label="Go to page"
                        className="w-12 rounded border border-black/15 dark:border-white/15 bg-transparent px-1.5 py-0.5 text-center text-gray-900 dark:text-white focus:outline-none focus-visible:ring-2 ring-black dark:ring-white"
                    />
                    <span>/ {numPages || '–'}</span>
                </form>

                <button onClick={() => go(1)} disabled={!numPages || page >= numPages} className={iconBtn} aria-label="Next page">
                    <ChevronRight size={18} />
                </button>
            </div>

            {/* Search bar */}
            {searchOpen && (
                <div className="shrink-0 flex flex-wrap items-center gap-2 px-2 sm:px-4 py-1.5 border-b border-black/5 dark:border-white/10 bg-white dark:bg-[#09090b] text-[13px]">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            runSearch(searchQuery);
                        }}
                        className="flex items-center gap-1.5 flex-1 min-w-[180px]"
                    >
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search in document…"
                            aria-label="Search in document"
                            className="w-full max-w-xs rounded-md border border-black/15 dark:border-white/15 bg-transparent px-2.5 py-1 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus-visible:ring-2 ring-black dark:ring-white"
                        />
                        <button
                            type="submit"
                            disabled={!pdfDoc || isSearching}
                            className="rounded-md bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 px-2.5 py-1 font-medium text-white dark:text-black disabled:opacity-40 transition-colors"
                        >
                            {isSearching ? 'Searching…' : 'Find'}
                        </button>
                    </form>

                    {activeTerm && !isSearching && (
                        <div className="flex items-center gap-1 tabular-nums text-gray-600 dark:text-gray-300">
                            <span>
                                {matchingPages.length > 0
                                    ? `Page ${matchingPages[matchIndex] ?? matchingPages[0]} (${matchIndex + 1} of ${matchingPages.length} pages)`
                                    : 'No matches'}
                            </span>
                            {matchingPages.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => jumpToMatch(-1)}
                                        className={iconBtn}
                                        aria-label="Previous match"
                                    >
                                        <ChevronUp size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => jumpToMatch(1)}
                                        className={iconBtn}
                                        aria-label="Next match"
                                    >
                                        <ChevronDown size={16} />
                                    </button>
                                </>
                            )}
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => {
                            clearSearch();
                            setSearchOpen(false);
                        }}
                        className={iconBtn}
                        aria-label="Close search"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Page area */}
            <div className="relative flex-1 min-h-0 flex flex-col">
                {!ready && !error && <BookOpeningLoader key={bookId} />}

                <div ref={boxRef} className="flex-1 min-h-0 overflow-auto bg-[#F7F6F2] dark:bg-[#121214]">
                    {error ? (
                        <p className="p-6 text-[14px] text-red-600 dark:text-red-400">{error}</p>
                    ) : !book ? null : (
                        <div className="flex flex-col items-center py-4 px-3" style={{ minWidth: 'fit-content' }}>
                            <Document
                                file={book.pdfUrl}
                                onLoadSuccess={(loadedPdf) => {
                                    setPdfDoc(loadedPdf);
                                    setNumPages(loadedPdf.numPages);
                                    const target = Math.min(page, loadedPdf.numPages);
                                    setPage(target);
                                    setPageInput(String(target));

                                    if (isScroll) {
                                        requestAnimationFrame(() => {
                                            if (target > 1) {
                                                pageRefs.current[target]?.scrollIntoView({ block: 'start' });
                                            }
                                            initialScrollDoneRef.current = true;
                                        });
                                    } else {
                                        initialScrollDoneRef.current = true;
                                    }
                                }}
                                onLoadError={(e) => {
                                    console.error(e);
                                    setError("Couldn't load the PDF. Ask support to check the file link.");
                                }}
                                loading={null}
                                className="flex flex-col items-center gap-4"
                            >
                                {isScroll ? (
                                    Array.from({ length: numPages }, (_, index) => {
                                        const pageNumber = index + 1;
                                        return (
                                            <div
                                                key={pageNumber}
                                                ref={(el) => {
                                                    pageRefs.current[pageNumber] = el;
                                                }}
                                                data-page-number={pageNumber}
                                                className="scroll-mt-4"
                                            >
                                                <Page
                                                    pageNumber={pageNumber}
                                                    width={pageWidth}
                                                    renderTextLayer={true}
                                                    customTextRenderer={customTextRenderer}
                                                    renderAnnotationLayer={false}
                                                    onRenderSuccess={() => setReady(true)}
                                                    onRenderError={() => setReady(true)}
                                                    className="shadow-md bg-white"
                                                />
                                            </div>
                                        );
                                    })
                                ) : (
                                    <Page
                                        pageNumber={page}
                                        width={pageWidth}
                                        renderTextLayer={true}
                                        customTextRenderer={customTextRenderer}
                                        renderAnnotationLayer={false}
                                        onRenderSuccess={() => setReady(true)}
                                        onRenderError={() => setReady(true)}
                                        className="shadow-md bg-white"
                                    />
                                )}
                            </Document>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookReader;
