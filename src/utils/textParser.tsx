import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';

// CRITICAL: You must import the KaTeX CSS for the math to render correctly!
import 'katex/dist/katex.min.css';

interface LLMResponseRendererProps {
    content: string;
}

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

const LLMResponseRenderer: React.FC<LLMResponseRendererProps> = ({ content }) => {
    return (
    <div className="w-full max-w-4xl mx-auto font-[sans-serif] text-gray-900 text-sm dark:text-gray-100">
        <div className="leading-loose dark:prose-invert max-w-none text-sm space-y-4">
        <ReactMarkdown
        remarkPlugins={[remarkMath, remarkGfm]}
        rehypePlugins={[rehypeKatex]}
        components={{
          // 1. Override standard text/paragraphs
            p: ({ node, ...props }) => (
                <p className="leading-loose text-[15px] sm:text-sm mb-4" {...props} />
            ),

          // 2. Override Links to render YouTube Videos
            a: ({ node, href, children, ...props }) => {
            if (!href) return null;

            const { id, start_time } = extractYoutubeData(href);

            // If it's a YouTube link, render an embedded iframe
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

            // Otherwise, render a standard web link
            return (
                <a 
                href={href} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-[#5b03f3] text-sm hover:underline"
                {...props}
                >
                    {children}
                </a>
            );
        },

          // 3. Override Code Blocks (for inline code and code blocks)
        code: ({ node, inline, className, children, ...props }: any) => {
        //const match = /language-(\w+)/.exec(className || '');
            
        if (!inline) {
            return (
            <div className="my-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-4 overflow-x-auto border text-sm border-gray-200 dark:border-gray-700">
                <code className={className} {...props}>
                    {children}
                </code>
            </div>
            );
        }
            // Inline code
            return (
                <code className="bg-gray-100 dark:bg-gray-800 text-pink-600 dark:text-pink-400 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
                    {children}
                </code>
            );
        },
    }}
    >
        {content}
    </ReactMarkdown>
    </div>
    </div>
    );
};

export default LLMResponseRenderer;


