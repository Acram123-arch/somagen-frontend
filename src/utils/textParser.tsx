import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';

// CRITICAL: You must import the KaTeX CSS for the math to render correctly!
import 'katex/dist/katex.min.css';

interface LLMResponseRendererProps {
    content: string;
}

// ---------------------------------------------------------------------------
// Highlight registry
// Built-in defaults work with no network. The backend list (if reachable)
// is merged on top, so new subjects' codes can be added without a rebuild.
// ---------------------------------------------------------------------------
type HL = { label: string; fill: string; color: string };
type HLMap = Record<string, HL>;

const DEFAULT_HL: HLMap = {
    intro: { label: 'INTRO',  fill: '#F3E8FF', color: '#581C87' },
    ck:    { label: 'CK',     fill: '#DBEAFE', color: '#1E3A8A' },
    cu:    { label: 'CU',     fill: '#DCFCE7', color: '#14532D' },
    ap:    { label: 'AP',     fill: '#FEF3C7', color: '#78350F' },
    negck: { label: 'NEG-CK', fill: '#FEE2E2', color: '#7F1D1D' },
    score: { label: 'SCORE',  fill: '#CFFAFE', color: '#164E63' },
};

const API_BASE = import.meta.env.VITE_API_URL ?? ''; // adjust to your project

let remote: HLMap | null = null;
let inflight: Promise<HLMap | null> | null = null;

const loadRemote = (): Promise<HLMap | null> => {
    if (remote) return Promise.resolve(remote);
    if (!inflight) {
        inflight = fetch(`${API_BASE}/highlight-styles`)
            .then((r) => {
                if (!r.ok) throw new Error('bad status');
                const type = r.headers.get('content-type') || '';
                if (!type.includes('application/json')) throw new Error('not json');
                return r.json();
            })
            .then((data: HLMap) => (remote = data)) // cache real success only
            .catch(() => null)                      // failures are not cached
            .finally(() => {
                inflight = null;
            });
    }
    return inflight;
};

const useHighlights = (): HLMap => {
    const [hl, setHl] = useState<HLMap>({ ...DEFAULT_HL, ...(remote ?? {}) });
    useEffect(() => {
        let alive = true;
        loadRemote().then((m) => {
            if (alive && m) setHl({ ...DEFAULT_HL, ...m });
        });
        return () => {
            alive = false;
        };
    }, []);
    return hl;
};

// ---------------------------------------------------------------------------
// Parser: :::code text ::: -> colored <span>. Unregistered codes stay as written.
// ---------------------------------------------------------------------------
const TOKEN = /:::([a-z][a-z0-9_-]*)[ \t]+(.+?)[ \t]*:::/g;

const preprocess = (text: string, hl: HLMap): string =>
    text.replace(TOKEN, (full, code: string, body: string) => {
        const s = hl[code];
        if (!s) return full;
        const tag = s.label ? `<b>[${s.label}]</b> ` : '';
        return `<span style="background-color:${s.fill};color:${s.color};padding:1px 5px;border-radius:3px;">${tag}${body}</span>`;
    });

// Allow inline styles on spans only; keep className so KaTeX classes survive
const sanitizeSchema = {
    ...defaultSchema,
    attributes: {
        ...defaultSchema.attributes,
        '*': [...(defaultSchema.attributes?.['*'] || []), 'className'],
        span: [...(defaultSchema.attributes?.span || []), 'style'],
    },
};

// Reply font, set here so the renderer looks right wherever it is used
const REPLY_FONT = '"Times New Roman", Times, serif';

// Code always stays monospace, even when the reply text is Georgia
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

/**
 * Robust YouTube ID and start_time extractor
 * Handles both youtube.com/watch?v=... and youtu.be/... formats
 */
const extractYoutubeData = (urlString: string) => {
    try {
        const url = new URL(urlString);
        let video_id = url.searchParams.get('v');

        // Fallback for youtu.be/ID URLs
        if (!video_id && url.hostname === 'youtu.be') {
            video_id = url.pathname.slice(1);
        }

        // Extract time (strip 's' if present, e.g., t=120s)
        let start_time = url.searchParams.get('t');
        if (start_time && start_time.endsWith('s')) {
            start_time = start_time.replace('s', '');
        }

        return { id: video_id, start_time };
    } catch (error) {
        return { id: null, start_time: null };
    }
};

// Font size is inherited from the parent (ChatScreen sets it responsively), so it can be smaller on phones.
// Everything wraps instead of scrolling sideways.
const LLMResponseRenderer: React.FC<LLMResponseRendererProps> = ({ content }) => {
    const hl = useHighlights();

    return (
        <div
            style={{ fontFamily: REPLY_FONT }}
            className="w-full min-w-0 max-w-full text-left text-gray-900 dark:text-gray-100 break-words [overflow-wrap:anywhere] [&>*:last-child]:mb-0 [&_.katex-display]:max-w-full [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden"
        >
            <ReactMarkdown
                remarkPlugins={[remarkMath, remarkGfm]}
                rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema], rehypeKatex]}
                components={{
                    // Paragraphs
                    p: ({ node, ...props }) => (
                        <p className="leading-[1.7] mb-4" {...props} />
                    ),

                    // Headings (Tailwind's reset strips these, so style them explicitly)
                    h1: ({ node, ...props }) => (
                        <h1 className="text-2xl sm:text-3xl font-bold leading-snug mt-6 mb-3" {...props} />
                    ),
                    h2: ({ node, ...props }) => (
                        <h2 className="text-xl sm:text-2xl font-bold leading-snug mt-6 mb-3" {...props} />
                    ),
                    h3: ({ node, ...props }) => (
                        <h3 className="text-lg sm:text-xl font-semibold leading-snug mt-5 mb-2" {...props} />
                    ),
                    h4: ({ node, ...props }) => (
                        <h4 className="text-base sm:text-lg font-semibold leading-snug mt-4 mb-2" {...props} />
                    ),

                    // Lists
                    ul: ({ node, ...props }) => (
                        <ul className="list-disc pl-6 mb-4 space-y-1.5 marker:text-gray-400" {...props} />
                    ),
                    ol: ({ node, ...props }) => (
                        <ol className="list-decimal pl-6 mb-4 space-y-1.5 marker:text-gray-400" {...props} />
                    ),
                    li: ({ node, ...props }) => (
                        <li className="leading-[1.7] pl-1" {...props} />
                    ),

                    strong: ({ node, ...props }) => (
                        <strong className="font-semibold" {...props} />
                    ),

                    blockquote: ({ node, ...props }) => (
                        <blockquote className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 my-4 text-gray-600 dark:text-gray-400 italic" {...props} />
                    ),

                    hr: ({ node, ...props }) => (
                        <hr className="my-6 border-gray-200 dark:border-gray-700" {...props} />
                    ),

                    // Tables (scroll sideways on small screens)
                    table: ({ node, ...props }) => (
                        <div className="my-4 overflow-x-auto">
                            <table className="w-full text-[0.85em] sm:text-[0.9em] border-collapse" {...props} />
                        </div>
                    ),
                    th: ({ node, ...props }) => (
                        <th className="text-left font-semibold px-2 py-1.5 sm:px-3 sm:py-2 border-b border-gray-300 dark:border-gray-600 bg-black/[0.03] dark:bg-white/5" {...props} />
                    ),
                    td: ({ node, ...props }) => (
                        <td className="px-2 py-1.5 sm:px-3 sm:py-2 border-b border-gray-200 dark:border-gray-700 align-top break-words [overflow-wrap:anywhere]" {...props} />
                    ),

                    // Links: render YouTube links as embedded videos
                    a: ({ node, href, children, ...props }) => {
                        if (!href) return null;

                        const { id, start_time } = extractYoutubeData(href);

                        if (id) {
                            const src = `https://www.youtube.com/embed/${id}${start_time ? `?start=${start_time}` : ''}`;
                            return (
                                <div className="w-full my-6 rounded-xl overflow-hidden shadow-lg bg-black aspect-video flex justify-center items-center">
                                    <iframe
                                        className="w-full h-full"
                                        src={src}
                                        title="YouTube video player"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            );
                        }

                        return (
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#5b03f3] dark:text-violet-400 underline underline-offset-2 decoration-[#5b03f3]/30 hover:decoration-current break-words [overflow-wrap:anywhere]"
                                {...props}
                            >
                                {children}
                            </a>
                        );
                    },

                    // <pre> would keep long lines on one row, so render children directly
                    pre: ({ children }: any) => <>{children}</>,

                    // Code (inline + blocks), always monospace
                    code: ({ node, inline, className, children, ...props }: any) => {
                        if (!inline) {
                            return (
                                <div className="my-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-3 sm:p-4 border border-gray-200 dark:border-gray-700 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                                    <code
                                        className={`${className || ''} text-[0.7em] sm:text-[0.75em] leading-relaxed whitespace-pre-wrap break-words`}
                                        style={{ fontFamily: MONO }}
                                        {...props}
                                    >
                                        {children}
                                    </code>
                                </div>
                            );
                        }
                        return (
                            <code
                                className="bg-gray-100 dark:bg-gray-800 text-pink-600 dark:text-pink-400 px-1.5 py-0.5 rounded text-[0.85em]"
                                style={{ fontFamily: MONO }}
                                {...props}
                            >
                                {children}
                            </code>
                        );
                    },
                }}
            >
                {preprocess(content, hl)}
            </ReactMarkdown>
        </div>
    );
};

export default LLMResponseRenderer;
