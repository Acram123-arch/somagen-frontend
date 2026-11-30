import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { Document, Page, pdfjs } from 'react-pdf';
import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { db } from '../utils/firebase'; // <-- adjust to where your firebase.ts lives
import type { Book } from './Library';

// Vite-friendly worker setup (pdfjs-dist is installed with react-pdf)
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

const iconBtn =
    'h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-700 dark:text-gray-200 hover:bg-black/[0.05] dark:hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors focus:outline-none focus-visible:ring-2 ring-violet-500';

const BookReader = () => {
    const { bookId } = useParams();
    const navigate = useNavigate();

    const [book, setBook] = useState<Book | null>(null);
    const [error, setError] = useState('');
    const [numPages, setNumPages] = useState(0);
    const [page, setPage] = useState(1);
    const [zoom, setZoom] = useState(1);
    const [boxWidth, setBoxWidth] = useState(0);

    const boxRef = useRef<HTMLDivElement>(null);
    const storageKey = `reader-page:${bookId}`;

    // Load book metadata
    useEffect(() => {
        if (!bookId) return;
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
    }, [bookId]);

    // Resume where the reader stopped
    useEffect(() => {
        try {
            const saved = Number(localStorage.getItem(storageKey));
            if (saved > 0) setPage(saved);
        } catch { /* storage unavailable */ }
    }, [storageKey]);

    useEffect(() => {
        try { localStorage.setItem(storageKey, String(page)); } catch { /* ignore */ }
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

    const go = useCallback(
        (delta: number) => {
            setPage((p) => Math.min(Math.max(1, p + delta), numPages || 1));
            boxRef.current?.scrollTo({ top: 0 });
        },
        [numPages],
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

                <button onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} className={`${iconBtn} hidden sm:inline-flex`} aria-label="Zoom out">
                    <Minus size={16} />
                </button>
                <button onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))} className={`${iconBtn} hidden sm:inline-flex`} aria-label="Zoom in">
                    <Plus size={16} />
                </button>

                <button onClick={() => go(-1)} disabled={page <= 1} className={iconBtn} aria-label="Previous page">
                    <ChevronLeft size={18} />
                </button>
                <span className="text-[13px] tabular-nums text-gray-600 dark:text-gray-300 min-w-[64px] text-center">
                    {numPages ? `${page} / ${numPages}` : '–'}
                </span>
                <button onClick={() => go(1)} disabled={!numPages || page >= numPages} className={iconBtn} aria-label="Next page">
                    <ChevronRight size={18} />
                </button>
            </div>

            {/* Page area */}
            <div ref={boxRef} className="flex-1 min-h-0 overflow-auto bg-[#F7F6F2] dark:bg-[#121214]">
                {error ? (
                    <p className="p-6 text-[14px] text-red-600 dark:text-red-400">{error}</p>
                ) : !book ? (
                    <p className="p-6 text-[14px] text-gray-500 dark:text-gray-400">Opening book…</p>
                ) : (
                    <div className="flex justify-center py-3 px-3" style={{ minWidth: 'fit-content' }}>
                        <Document
                            file={book.pdfUrl}
                            onLoadSuccess={({ numPages }) => {
                                setNumPages(numPages);
                                setPage((p) => Math.min(p, numPages));
                            }}
                            onLoadError={(e) => {
                                console.error(e);
                                setError("Couldn't load the PDF. Ask support to check the file link.");
                            }}
                            loading={<p className="p-6 text-[14px] text-gray-500 dark:text-gray-400">Loading pages…</p>}
                        >
                            <Page
                                pageNumber={page}
                                width={pageWidth}
                                renderTextLayer={false}
                                renderAnnotationLayer={false}
                                className="shadow-md bg-white"
                            />
                        </Document>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BookReader;
