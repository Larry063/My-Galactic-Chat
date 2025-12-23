"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { saveAs } from "file-saver";
import { X, Download, Copy, Check } from "lucide-react";

interface QuoteCardProps {
    text: string;
    persona: any;
    onClose: () => void;
}

export default function QuoteCard({ text, persona, onClose }: QuoteCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownload = async () => {
        if (!cardRef.current) return;
        setIsDownloading(true);
        try {
            const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
            saveAs(dataUrl, `galactic_quote_${Date.now()}.png`);
        } catch (err) {
            console.error("Failed to generate image", err);
        }
        setIsDownloading(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="relative bg-white/10 p-6 rounded-2xl shadow-2xl max-w-md w-full flex flex-col gap-6 border border-white/20">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute -top-3 -right-3 p-2 bg-white text-black rounded-full shadow-lg hover:rotate-90 transition-transform"
                >
                    <X size={20} />
                </button>

                {/* The Card Itself (This part gets screenshotted) */}
                <div
                    ref={cardRef}
                    className={`relative p-8 rounded-xl overflow-hidden text-white flex flex-col gap-6 select-none ${persona.avatarColor} bg-gradient-to-br from-black/20 to-transparent`}
                    style={{ minHeight: "300px", justifyContent: "center" }}
                >
                    {/* Decorative Watermark */}
                    <div className="absolute top-0 right-0 p-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

                    {/* Content */}
                    <div className="relative z-10">
                        <div className="text-4xl opacity-50 font-serif leading-none mb-4">“</div>
                        <p className="text-xl md:text-2xl font-medium leading-relaxed font-serif tracking-wide text-center">
                            {text}
                        </p>
                        <div className="text-4xl opacity-50 font-serif leading-none mt-4 text-right">”</div>
                    </div>

                    {/* Footer */}
                    <div className="relative z-10 flex items-center justify-center gap-3 mt-4 border-t border-white/20 pt-4">
                        <div className={`w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold`}>
                            {persona.icon}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-bold tracking-wider uppercase">{persona.name}</span>
                            <span className="text-[10px] opacity-70 uppercase tracking-widest">Galactic AI</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={handleDownload}
                        disabled={isDownloading}
                        className="flex-1 py-3 bg-white text-black font-semibold rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                    >
                        {isDownloading ? <span className="animate-spin">⏳</span> : <Download size={18} />}
                        保存卡片
                    </button>
                </div>
            </div>
        </div>
    );
}
