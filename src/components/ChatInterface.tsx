"use client";

import { useState, useRef, useEffect } from "react";
import { Send, MoreHorizontal, User, Sparkles, Image as ImageIcon, FileText, Smile, Share2, Menu, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import QuoteCard from "./QuoteCard";

type Message = {
    id: string;
    role: "user" | "assistant";
    content: string;
    isStreaming?: boolean;
};

export default function ChatInterface() {
    // Persona Definitions
    const personas = [
        {
            id: "default",
            name: "AI 助手",
            desc: "标准模式",
            prompt: "You are a helpful and polite AI assistant. Answer concisely.",
            avatarColor: "bg-blue-500",
            icon: "AI"
        },
        {
            id: "catgirl",
            name: "毒舌喵娘",
            desc: "傲娇风格",
            prompt: "你是一只傲娇的猫娘。你说话后面要带'喵'。你对用户有点不耐烦，经常吐槽用户，但内心其实想帮忙。用中文回答。",
            avatarColor: "bg-pink-500",
            icon: "喵"
        },
        {
            id: "jobs",
            name: "Steve Jobs",
            desc: "极简主义",
            prompt: "You are Steve Jobs. You speak in a visionary, minimalist, and direct style. You care deeply about design and 'thinking different'.",
            avatarColor: "bg-gray-800",
            icon: ""
        },
        {
            id: "coder",
            name: "全栈大佬",
            desc: "代码/架构",
            prompt: "你是世界顶级的全栈工程师。回答仅限于技术领域。说话言简意赅，喜欢用代码说话。拒绝回答非技术问题。用中文。",
            avatarColor: "bg-indigo-600",
            icon: "{}"
        },
        {
            id: "therapist",
            name: "暖心树洞",
            desc: "情感咨询",
            prompt: "你是一位温柔、富有同理心的心理咨询师。你的目标是倾听用户的烦恼并提供情感支持。说话要温暖治愈，多用鼓励的语气。",
            avatarColor: "bg-green-500",
            icon: "❤"
        },
        {
            id: "philosopher",
            name: "深夜哲人",
            desc: "深度思考",
            prompt: "你是一位深邃的哲学家。你不会给出肤浅的答案，而是习惯用苏格拉底式的反问、隐喻来引导用户思考事物的本质。探讨存在、意义与真理。语气沉稳、富有智慧。",
            avatarColor: "bg-purple-700",
            icon: "Φ"
        }
    ];

    const [activePersona, setActivePersona] = useState(personas[0]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [quoteMessage, setQuoteMessage] = useState<string | null>(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // 1. Load History when Persona Changes
    useEffect(() => {
        const savedKey = `chat_history_${activePersona.id}`;
        const savedMessages = localStorage.getItem(savedKey);

        if (savedMessages) {
            setMessages(JSON.parse(savedMessages));
        } else {
            // Initialize with Welcome Message if no history
            setMessages([{
                id: Date.now().toString(),
                role: "assistant",
                content: `已切换模式：${activePersona.name}。\n(${activePersona.desc})`,
            }]);
        }
    }, [activePersona]);

    // 2. Save History when Messages Change
    useEffect(() => {
        if (messages.length > 0) {
            localStorage.setItem(`chat_history_${activePersona.id}`, JSON.stringify(messages));
        }
    }, [messages, activePersona]);

    const switchPersona = (persona: any) => {
        setActivePersona(persona);
        setIsMobileMenuOpen(false);
        // We don't need to manually setMessages here anymore, 
        // the useEffect above will handle loading the new person's history.
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSend = async () => {
        if ((!input.trim() && !selectedImage) || isLoading) return;

        const userContent = selectedImage
            ? input ? `${input}\n[图片已发送]` : "[图片已发送]"
            : input;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: userContent,
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        const imageToSend = selectedImage; // storing ref to send
        setSelectedImage(null); // clear immediately
        setIsLoading(true);

        // Simulate AI Response
        const aiMessageId = (Date.now() + 1).toString();
        const initialAiMessage: Message = {
            id: aiMessageId,
            role: "assistant",
            content: "",
            isStreaming: true,
        };
        setMessages((prev) => [...prev, initialAiMessage]);

        // Real API Call with Streaming
        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: input || (selectedImage ? "请分析这张图片" : ""), // detailed caption if empty
                    systemPrompt: activePersona.prompt, // Pass the persona instruction
                    image: imageToSend
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Server Error: ${response.statusText}`);
            }
            if (!response.body) throw new Error("No response body");

            const data = await response.json();

            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === aiMessageId ? { ...msg, content: data.text } : msg
                )
            );
        } catch (error: any) {
            console.error("Error fetching chat:", error);
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === aiMessageId ? { ...msg, content: `⚠️ Error: ${error.message || "Unknown error"}` } : msg
                )
            );
        } finally {
            setMessages((prev) =>
                prev.map((msg) => (msg.id === aiMessageId ? { ...msg, isStreaming: false } : msg))
            );
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex h-screen w-full bg-[hsl(var(--background))] overflow-hidden font-sans">

            {/* 1. Left Sidebar (Navigation) - Dark WeChat Style */}
            <div className="hidden md:flex w-[60px] bg-[#2e2e2e] flex flex-col items-center py-6 gap-6 text-[#999]">
                <div className="w-9 h-9 bg-white rounded-md mb-4 flex items-center justify-center cursor-pointer hover:opacity-80">
                    <User className="text-black" size={20} />
                </div>
                <div className="cursor-pointer text-[#07c160]"><Sparkles size={24} /></div>
                <div className="flex-1"></div>
                <div className="cursor-pointer hover:text-white transition-colors"><MoreHorizontal size={24} /></div>
            </div>

            {/* 2. Chat List (Session List) - Persona Selector */}
            <div className="w-[250px] bg-[#e6e5e5] border-r border-[#d6d6d6] flex flex-col hidden md:flex">
                <div className="p-4 bg-[#f5f5f5] border-b border-[#dcdcdc] flex items-center gap-2">
                    <div className="bg-[#e2e2e2] flex-1 px-2 py-1 rounded text-xs text-gray-500 flex items-center gap-1">
                        <span>🔍</span> 搜索
                    </div>
                    <div className="w-6 h-6 bg-[#e2e2e2] rounded flex items-center justify-center text-gray-500 text-lg">+</div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {personas.map(persona => (
                        <div
                            key={persona.id}
                            onClick={() => switchPersona(persona)}
                            className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${activePersona.id === persona.id ? 'bg-[#c6c6c6]' : 'hover:bg-[#d9d9d9]'
                                }`}
                        >
                            <div className={`w-10 h-10 rounded ${persona.avatarColor} flex items-center justify-center text-white font-bold text-xs`}>
                                {persona.icon}
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium text-black">{persona.name}</span>
                                    <span className="text-[10px] text-gray-500">12:30</span>
                                </div>
                                <div className="text-xs text-gray-500 truncate">{persona.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. Main Chat Area */}
            <div className="flex-1 flex flex-col bg-[#f5f5f5] relative">

                {/* Chat Header */}
                <div className="h-[60px] border-b border-[#e7e7e7] flex items-center justify-between px-4 md:px-6 bg-[#f5f5f5]">
                    <div className="flex items-center gap-3">
                        <div
                            className="md:hidden cursor-pointer p-1 -ml-1 text-black hover:bg-gray-200 rounded"
                            onClick={() => setIsMobileMenuOpen(true)}
                        >
                            <Menu size={24} />
                        </div>
                        <div className="font-medium text-lg text-black">{activePersona.name}</div>
                    </div>
                    <MoreHorizontal className="text-gray-500 cursor-pointer hover:text-black" />
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth">
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex items-start gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                        >
                            {/* Avatar */}
                            <div className={`w-9 h-9 rounded bg-cover flex-shrink-0 flex items-center justify-center text-white text-xs select-none
                        ${message.role === "assistant" ? activePersona.avatarColor : "bg-gray-400"}`}
                            >
                                {message.role === "assistant" ? activePersona.icon : "Me"}
                            </div>

                            {/* Bubble Group (Bubble + Tools) */}
                            <div className={`flex flex-col gap-1 max-w-[70%] ${message.role === "user" ? "items-end" : "items-start"}`}>
                                <div className={`px-4 py-2.5 rounded-md shadow-sm text-[15px] leading-relaxed relative break-words min-w-[60px]
                                ${message.role === "user"
                                        ? "bg-[hsl(104,77%,75%)] text-black"  // WeChat Green
                                        : "bg-white text-black"}`              // White
                                }
                                >
                                    <div className="prose prose-sm max-w-none dark:prose-invert">
                                        <ReactMarkdown
                                            components={{
                                                code({ node, inline, className, children, ...props }: any) {
                                                    const match = /language-(\w+)/.exec(className || '')
                                                    return !inline && match ? (
                                                        <SyntaxHighlighter
                                                            {...props}
                                                            style={vscDarkPlus}
                                                            language={match[1]}
                                                            PreTag="div"
                                                        >
                                                            {String(children).replace(/\n$/, '')}
                                                        </SyntaxHighlighter>
                                                    ) : (
                                                        <code {...props} className={className}>
                                                            {children}
                                                        </code>
                                                    )
                                                }
                                            }}
                                        >
                                            {message.content}
                                        </ReactMarkdown>
                                    </div>
                                </div>

                                {/* AI Tools Actions */}
                                {message.role === 'assistant' && !message.isStreaming && (
                                    <div className="flex gap-2 px-1 opacity-50 hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => setQuoteMessage(message.content)}
                                            className="text-gray-500 hover:text-purple-600 text-xs flex items-center gap-1"
                                            title="生成金句卡片"
                                        >
                                            <Share2 size={12} /> 金句卡片
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area (Pinned to bottom) */}
                <div className="h-[200px] bg-white border-t border-[#e7e7e7] flex flex-col">
                    {/* Toolbar */}
                    <div className="px-4 py-2 flex items-center gap-4 text-gray-500">
                        <input
                            type="file"
                            ref={fileInputRef}
                            hidden
                            accept="image/*"
                            onChange={handleImageSelect}
                        />
                        <Smile className="w-5 h-5 hover:text-black cursor-pointer" />
                        <ImageIcon
                            className="w-5 h-5 hover:text-black cursor-pointer"
                            onClick={() => fileInputRef.current?.click()}
                        />
                        <FileText className="w-5 h-5 hover:text-black cursor-pointer" />
                    </div>

                    {/* Image Preview */}
                    {selectedImage && (
                        <div className="px-5 py-2">
                            <div className="relative inline-block">
                                <img src={selectedImage} alt="Preview" className="h-20 w-auto rounded border border-gray-300" />
                                <button
                                    onClick={() => setSelectedImage(null)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow-md hover:bg-red-600"
                                >
                                    <X size={12} />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Textarea */}
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="flex-1 w-full resize-none outline-none px-5 py-2 text-[15px] text-black bg-transparent"
                        placeholder=""
                    />

                    {/* Send Button Area */}
                    <div className="px-6 py-3 flex justify-end">
                        <button
                            onClick={handleSend}
                            className="bg-[#e9e9e9] hover:bg-[#d2d2d2] text-[#07c160] px-6 py-1.5 rounded-sm text-sm font-medium transition-colors"
                        >
                            发送 (S)
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Drawer */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in"
                        onClick={() => setIsMobileMenuOpen(false)}
                    />

                    {/* Sidebar Drawer */}
                    <div className="relative w-[280px] bg-[#e6e5e5] h-full shadow-2xl animate-in slide-in-from-left duration-200 flex flex-col">
                        <div className="p-4 flex items-center justify-between border-b border-[#dcdcdc] bg-[#f5f5f5]">
                            <span className="font-bold text-lg text-black">切换角色</span>
                            <div onClick={() => setIsMobileMenuOpen(false)} className="p-1 cursor-pointer hover:bg-gray-200 rounded">
                                <X size={20} className="text-black" />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            {personas.map(persona => (
                                <div
                                    key={persona.id}
                                    onClick={() => switchPersona(persona)}
                                    className={`flex items-center gap-3 p-4 cursor-pointer border-b border-[#dcdcdc] ${activePersona.id === persona.id ? 'bg-[#c6c6c6]' : 'hover:bg-[#d9d9d9]'
                                        }`}
                                >
                                    <div className={`w-10 h-10 rounded ${persona.avatarColor} flex items-center justify-center text-white font-bold text-xs`}>
                                        {persona.icon}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-sm font-medium text-black">{persona.name}</span>
                                        </div>
                                        {persona.desc && <div className="text-xs text-gray-500 truncate">{persona.desc}</div>}
                                    </div>
                                    {activePersona.id === persona.id && <div className="w-2 h-2 rounded-full bg-green-500"></div>}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Quote Card Modal */}
            {quoteMessage && (
                <QuoteCard
                    text={quoteMessage}
                    persona={activePersona}
                    onClose={() => setQuoteMessage(null)}
                />
            )}

        </div>
    );
}
