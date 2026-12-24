import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import ePub, { type Rendition, type Book as EpubBook } from 'epubjs';
import { ArrowLeft, ChevronLeft, ChevronRight, FileText, Minus, Plus, Rows2, Search, X } from 'lucide-react';
import BookOpeningLoader from './BookOpeningLoader';

const iconBtn =
    'h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-lg text-gray-700 dark:text-gray-200 hover:bg-black/[0.05] dark:hover:bg-white/10 disabled:opacity-35 transition-colors focus:outline-none focus-visible:ring-2 ring-black dark:ring-white';

const MODE_KEY = 'reader-scroll-mode-v2'; // shared with the PDF reader

// localStorage can throw (private mode, blocked storage)
const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* ignore */ } };

type Section = {
    load: (request: unknown) => Promise<unknown>;
    unload: () => void;
    find: (query: string) => { cfi: string }[];
};

type Props = { bookId: string; title: string; url: string; onBack: () => void };

const EpubReader = ({ bookId, title, url, onBack }: Props) => {
    const boxRef = useRef<HTMLDivElement>(null);
    const bookRef = useRef<EpubBook | null>(null);
    const renditionRef = useRef<Rendition | null>(null);
    const highlightRef = useRef('');
    const searchRunRef = useRef(0);
    const cfiKey = `reader-cfi:${bookId}`;

    const [isScroll, setIsScroll] = useState(() => read(MODE_KEY) === 'scroll');
    const [fontSize, setFontSize] = useState(100);
    const [ready, setReady] = useState(false);
    const [error, setError] = useState('');
    const [progress, setProgress] = useState<number | null>(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [matches, setMatches] = useState<string[] | null>(null);
    const [matchIndex, setMatchIndex] = useState(0);
    const [searching, setSearching] = useState(false);
    const fontSizeRef = useRef(fontSize);

    const prev = useCallback(() => { renditionRef.current?.prev(); }, []);
    const next = useCallback(() => { renditionRef.current?.next(); }, []);

    // Open the book. Rebuilt when the view mode changes; the saved position is restored.
    useEffect(() => {
        const el = boxRef.current;
        if (!el) return;
        let cancelled = false;
        const abort = new AbortController();
        setReady(false);
        setError('');

        (async () => {
            try {
                // Fetch the bytes ourselves: Firebase URLs end in a query string, which confuses epub.js
                const res = await fetch(url, { signal: abort.signal });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.arrayBuffer();
                if (cancelled) return;

                const book = ePub(data);
                bookRef.current = book;
                const rendition = book.renderTo(el, {
                    width: '100%',
                    height: '100%',
                    spread: 'none',
                    flow: isScroll ? 'scrolled' : 'paginated',
                    manager: isScroll ? 'continuous' : 'default',
                });
                renditionRef.current = rendition;

                const dark = document.documentElement.classList.contains('dark')
                    || window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (dark) {
                    rendition.themes.default({
                        'body, p, div, span, li, h1, h2, h3, h4, h5, h6': { color: '#e5e7eb !important' },
                        a: { color: '#93c5fd !important' },
                    });
                }
                rendition.themes.fontSize(`${fontSizeRef.current}%`);

                rendition.on('relocated', (location: { start: { cfi: string } }) => {
                    write(cfiKey, location.start.cfi);
                    if (book.locations.length()) {
                        setProgress(Math.round(book.locations.percentageFromCfi(location.start.cfi) * 100));
                    }
                });

                // Key and touch events inside the book's iframe don't reach window
                rendition.on('keyup', (e: KeyboardEvent) => {
                    if (e.key === 'ArrowRight') next();
                    if (e.key === 'ArrowLeft') prev();
                });
                let startX = 0;
                rendition.on('touchstart', (e: TouchEvent) => { startX = e.changedTouches[0].screenX; });
                rendition.on('touchend', (e: TouchEvent) => {
                    const dx = e.changedTouches[0].screenX - startX;
                    if (!isScroll && Math.abs(dx) > 50) (dx < 0 ? next : prev)();
                });

                await rendition.display(read(cfiKey) || undefined);
                if (cancelled) return;
                setReady(true);

                // EPUBs have no fixed page numbers, so show progress as a percentage
                await book.locations.generate(1600);
                if (!cancelled) rendition.reportLocation();
            } catch (e) {
                if (cancelled) return;
                console.error(e);
                setError("Couldn't load this EPUB. Check your connection and try again.");
            }
        })();

        return () => {
            cancelled = true;
            abort.abort();
            bookRef.current?.destroy();
            bookRef.current = null;
            renditionRef.current = null;
            highlightRef.current = '';
        };
    }, [url, isScroll, cfiKey, next, prev]);

    useEffect(() => {
        fontSizeRef.current = fontSize;
        renditionRef.current?.themes.fontSize(`${fontSize}%`);
    }, [fontSize]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement) return;
            if (e.key === 'ArrowRight') next();
            if (e.key === 'ArrowLeft') prev();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [next, prev]);

    const clearHighlight = () => {
        if (highlightRef.current) renditionRef.current?.annotations.remove(highlightRef.current, 'highlight');
        highlightRef.current = '';
    };

    const showMatch = async (list: string[], index: number) => {
        const rendition = renditionRef.current;
        if (!rendition || !list.length) return;
        const i = (index + list.length) % list.length;
        setMatchIndex(i);
        clearHighlight();
        await rendition.display(list[i]);
        rendition.annotations.highlight(list[i]);
        highlightRef.current = list[i];
    };

    const runSearch = async (e: FormEvent) => {
        e.preventDefault();
        const book = bookRef.current;
        const term = query.trim();
        if (!book || !term) return;
        const run = ++searchRunRef.current;
        setSearching(true);
        setMatches(null);
        clearHighlight();

        try {
            const found: string[] = [];
            const sections = (book.spine as unknown as { spineItems: Section[] }).spineItems;
            for (const section of sections) {
                if (searchRunRef.current !== run) return;
                await section.load(book.load.bind(book));
                found.push(...section.find(term).map((m) => m.cfi));
                section.unload();
            }
            if (searchRunRef.current !== run) return;
            setMatches(found);
            await showMatch(found, 0);
        } catch (err) {
            console.error('EPUB search failed:', err);
        } finally {
            if (searchRunRef.current === run) setSearching(false);
        }
    };

    const closeSearch = () => {
        searchRunRef.current++;
        clearHighlight();
        setSearching(false);
        setMatches(null);
        setQuery('');
        setSearchOpen(false);
    };

    const toolbar = 'shrink-0 flex items-center gap-1 px-2 sm:px-4 border-b border-black/5 dark:border-white/10 bg-white dark:bg-[#09090b]';

    return (
        <div className="h-full flex flex-col min-h-0">
            <div className={`${toolbar} h-12`}>
                <button onClick={onBack} className={iconBtn} aria-label="Back to library"><ArrowLeft size={18} /></button>
                <div className="flex-1 min-w-0 px-1 truncate text-[14px] font-medium text-gray-900 dark:text-white">{title}</div>
                <button
                    onClick={() => { closeSearch(); setIsScroll(!isScroll); write(MODE_KEY, isScroll ? 'single' : 'scroll'); }}
                    className={iconBtn}
                    aria-label={isScroll ? 'Switch to single page view' : 'Switch to continuous scroll'}
                >
                    {isScroll ? <Rows2 size={17} /> : <FileText size={17} />}
                </button>
                <button onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))} className={iconBtn} aria-label="Search document"><Search size={17} /></button>
                <button onClick={() => setFontSize((s) => Math.max(70, s - 10))} className={iconBtn} aria-label="Smaller text"><Minus size={16} /></button>
                <button onClick={() => setFontSize((s) => Math.min(200, s + 10))} className={iconBtn} aria-label="Larger text"><Plus size={16} /></button>
                <button onClick={prev} disabled={!ready} className={iconBtn} aria-label="Previous page"><ChevronLeft size={18} /></button>
                <span className="w-10 text-center text-[13px] tabular-nums text-gray-600 dark:text-gray-300">{progress === null ? '–' : `${progress}%`}</span>
                <button onClick={next} disabled={!ready} className={iconBtn} aria-label="Next page"><ChevronRight size={18} /></button>
            </div>

            {searchOpen && (
                <div className={`${toolbar} py-1.5 text-[13px] text-gray-600 dark:text-gray-300`}>
                    <form onSubmit={runSearch} className="flex-1 min-w-0">
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search, then press Enter"
                            aria-label="Search in document"
                            className="w-full max-w-xs rounded-md border border-black/15 dark:border-white/15 bg-transparent px-2.5 py-1 text-gray-900 dark:text-white"
                        />
                    </form>
                    {searching && <span>Searching…</span>}
                    {matches && (
                        <span className="tabular-nums">{matches.length ? `${matchIndex + 1} of ${matches.length}` : 'No matches'}</span>
                    )}
                    {matches && matches.length > 1 && (
                        <>
                            <button onClick={() => showMatch(matches, matchIndex - 1)} className={iconBtn} aria-label="Previous match"><ChevronLeft size={16} /></button>
                            <button onClick={() => showMatch(matches, matchIndex + 1)} className={iconBtn} aria-label="Next match"><ChevronRight size={16} /></button>
                        </>
                    )}
                    <button onClick={closeSearch} className={iconBtn} aria-label="Close search"><X size={16} /></button>
                </div>
            )}

            <div className="relative flex-1 min-h-0 bg-[#F7F6F2] dark:bg-[#121214]">
                {!ready && !error && <BookOpeningLoader key={bookId} />}
                {error && <p className="p-6 text-[14px] text-red-600 dark:text-red-400">{error}</p>}
                <div ref={boxRef} className="h-full w-full max-w-3xl mx-auto" />
            </div>
        </div>
    );
};

export default EpubReader;
