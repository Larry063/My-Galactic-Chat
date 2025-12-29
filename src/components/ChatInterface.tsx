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
            icon: "喵",
            sprite: "https://api.dicebear.com/9.x/avataaars/svg?seed=Felix&clothing=graphicShirt&hair=longHair&hairColor=pastelPink&top=longCoat"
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
    const messagesEndRef = useRef<HTMLDivElement>(null);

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

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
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
                    message: input,
                    systemPrompt: activePersona.prompt // Pass the persona instruction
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

    // Toggle Mode
    const [isGalgameMode, setIsGalgameMode] = useState(true); // Default to Galgame for impact

    // Get the latest message to display in Galgame mode
    const latestMessage = messages.length > 0 ? messages[messages.length - 1] : null;

    return (
        <div className="flex h-screen w-full bg-[#f5f5f5] overflow-hidden font-sans relative">

            {/* Galgame Mode Background & Layout */}
            {isGalgameMode ? (
                <div className={`absolute inset-0 transition-colors duration-500 ${activePersona.avatarColor} bg-opacity-10`}>
                    {/* 1. Dynamic Background Layer */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-0 pointer-events-none" />

                    {/* 2. Character Sprite Area (Placeholder) */}
                    <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 z-10 animate-in fade-in slide-in-from-bottom-10 duration-700">
                        {/* In a real app, this would be <Image src={persona.sprite} /> */}
                        <div className={`w-[300px] h-[300px] md:w-[500px] md:h-[500px] rounded-full blur-3xl opacity-20 ${activePersona.avatarColor} absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`}></div>

                        {/* Sprite or Icon */}
                        {(activePersona as any).sprite ? (
                            <img
                                src={(activePersona as any).sprite}
                                alt={activePersona.name}
                                className="h-[50vh] md:h-[70vh] object-contain drop-shadow-2xl transition-transform hover:scale-105"
                            />
                        ) : (
                            <div className="text-[200px] md:text-[300px] drop-shadow-2xl filter hover:scale-105 transition-transform cursor-pointer" onClick={() => handleSend()}>
                                {activePersona.icon}
                            </div>
                        )}
                    </div>

                    {/* 3. Top Controls (Mode Switch & Settings) */}
                    <div className="absolute top-0 w-full p-4 flex justify-between items-center z-50 text-white/50 hover:text-white transition-colors">
                        <div
                            className="cursor-pointer flex items-center gap-2 hover:bg-white/10 px-3 py-1 rounded-full backdrop-blur-md transition-all"
                            onClick={() => setIsMobileMenuOpen(true)}
                        >
                            <Menu size={20} />
                            <span className="text-sm font-medium">{activePersona.name}</span>
                        </div>

                        {/* Love Meter (Only for Catgirl) */}
                        {activePersona.id === 'catgirl' && (
                            <div className="flex items-center gap-1 bg-pink-500/20 px-3 py-1 rounded-full backdrop-blur border border-pink-500/30">
                                <span className="text-pink-400">❤</span>
                                <span className="text-xs font-bold text-pink-200">好感度: 50%</span>
                                <div className="w-20 h-2 bg-black/50 rounded-full overflow-hidden ml-2">
                                    <div className="h-full bg-gradient-to-r from-pink-500 to-red-500 w-[50%]"></div>
                                </div>
                            </div>
                        )}

                        <div
                            className="cursor-pointer bg-black/30 p-2 rounded-full backdrop-blur-md border border-white/10 hover:bg-white/20"
                            onClick={() => setIsGalgameMode(false)}
                            title="切换回微信模式"
                        >
                            <User size={20} />
                        </div>
                    </div>

                    {/* 4. Galgame Dialogue Box */}
                    <div className="absolute bottom-6 left-4 right-4 md:left-24 md:right-24 z-50">
                        <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl relative">
                            {/* Name Tag */}
                            <div className="absolute -top-5 left-8">
                                <span className={`px-6 py-1.5 rounded-t-lg font-bold text-white text-sm tracking-widest ${activePersona.avatarColor} shadow-lg shadow-${activePersona.avatarColor}/50`}>
                                    {latestMessage?.role === 'user' ? 'ME' : activePersona.name}
                                </span>
                            </div>

                            {/* Dialogue Text */}
                            <div className="min-h-[80px] mb-4 text-white/90 text-lg md:text-xl font-medium leading-relaxed tracking-wide shadow-black drop-shadow-md">
                                {isLoading && latestMessage?.role === 'user' ? (
                                    <span className="animate-pulse italic text-white/50">正在思考...</span>
                                ) : (
                                    latestMessage ? (
                                        <ReactMarkdown
                                            components={{
                                                code({ node, inline, className, children, ...props }: any) {
                                                    return <code className="bg-white/10 text-yellow-300 px-1 rounded" {...props}>{children}</code>
                                                }
                                            }}
                                        >
                                            {latestMessage.content}
                                        </ReactMarkdown>
                                    ) : (
                                        <span className="text-white/40 italic">等待开始对话...</span>
                                    )
                                )}
                            </div>

                            {/* Input Area (Merged into Dialogue Box) */}
                            <div className="relative border-t border-white/10 pt-4 flex gap-4 items-center">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="输入你的回答..."
                                    className="flex-1 bg-transparent text-white placeholder-white/30 outline-none text-base font-light"
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={isLoading || !input.trim()}
                                    className="text-white/70 hover:text-white disabled:opacity-30 transition-colors"
                                >
                                    <Send size={20} />
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
            ) : (
                <>
                    {/* --- Classic Mode Structure (WeChat Style) --- */}
                    {/* 1. Left Sidebar (Navigation) - Hidden on Mobile */}
                    <div className="hidden md:flex w-[60px] bg-[#2e2e2e] flex flex-col items-center py-6 gap-6 text-[#999]">
                        <div
                            className="w-9 h-9 bg-white rounded-md mb-4 flex items-center justify-center cursor-pointer hover:opacity-80 transition-transform hover:scale-105"
                            onClick={() => setIsGalgameMode(true)}
                            title="切换到 Galgame 模式"
                        >
                            <Sparkles className="text-purple-600" size={20} />
                        </div>
                        <div className="cursor-pointer text-[#07c160]"><Sparkles size={24} /></div>
                        <div className="flex-1"></div>
                        <div className="cursor-pointer hover:text-white transition-colors"><MoreHorizontal size={24} /></div>
                    </div>

                    {/* 2. Chat List (Session List) - Hidden on Mobile */}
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

                    {/* 3. Main Chat Area - Full Width on Mobile */}
                    <div className="flex-1 flex flex-col bg-[#f5f5f5] relative w-full">

                        {/* Chat Header */}
                        <div className="h-[60px] border-b border-[#e7e7e7] flex items-center justify-between px-4 md:px-6 bg-[#f5f5f5] z-10">
                            <div className="flex items-center gap-3">
                                {/* Mobile Menu Toggle */}
                                <div
                                    className="md:hidden cursor-pointer p-1 -ml-1 text-black hover:bg-gray-200 rounded"
                                    onClick={() => setIsMobileMenuOpen(true)}
                                >
                                    <Menu size={24} />
                                </div>
                                <div className="font-medium text-lg text-black">{activePersona.name}</div>
                            </div>
                            <div className="flex gap-4">
                                <button
                                    className="text-gray-500 hover:text-purple-600 transition-colors focus:outline-none"
                                    onClick={() => setIsGalgameMode(true)}
                                    title="进入沉浸模式"
                                >
                                    <Sparkles className="cursor-pointer" />
                                </button>
                                <MoreHorizontal className="text-gray-500 cursor-pointer hover:text-black" />
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 scroll-smooth">
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} gap-3`}
                                >
                                    {message.role === "assistant" && (
                                        <div className={`w-9 h-9 rounded flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-sm ${activePersona.avatarColor}`}>
                                            {activePersona.icon}
                                        </div>
                                    )}

                                    <div className={`max-w-[85%] md:max-w-[70%] group relative ${message.role === "user"
                                        ? "bg-[#95ec69] text-black" // WeChat Green
                                        : "bg-white text-black ring-1 ring-black/5" // WeChat White
                                        } px-3 py-2 rounded-[4px] shadow-sm text-sm leading-relaxed break-words`}>

                                        {/* Message Bubble Arrow */}
                                        <div className={`absolute top-3 w-2 h-2 transform rotate-45 ${message.role === 'user'
                                            ? '-right-1 bg-[#95ec69]'
                                            : '-left-1 bg-white'
                                            }`}></div>

                                        <div className="relative z-10">
                                            <ReactMarkdown
                                                components={{
                                                    code({ node, inline, className, children, ...props }: any) {
                                                        const match = /language-(\w+)/.exec(className || '')
                                                        return !inline && match ? (
                                                            <div className="text-xs my-2 rounded overflow-hidden shadow-sm border border-gray-100">
                                                                <div className="bg-gray-100 px-2 py-1 text-gray-500 font-mono text-[10px] flex justify-between">
                                                                    <span>{match[1]}</span>
                                                                    <span className="cursor-pointer hover:text-blue-500">Copy</span>
                                                                </div>
                                                                <SyntaxHighlighter
                                                                    {...props}
                                                                    style={vscDarkPlus}
                                                                    language={match[1]}
                                                                    PreTag="div"
                                                                    customStyle={{ margin: 0, borderRadius: 0, fontSize: '12px' }}
                                                                >
                                                                    {String(children).replace(/\n$/, '')}
                                                                </SyntaxHighlighter>
                                                            </div>
                                                        ) : (
                                                            <code {...props} className="bg-black/5 text-red-500 px-1 rounded font-mono text-xs">
                                                                {children}
                                                            </code>
                                                        )
                                                    }
                                                }}
                                            >
                                                {message.content}
                                            </ReactMarkdown>
                                        </div>

                                        {/* Share / Tools Button */}
                                        {message.role === 'assistant' && !message.isStreaming && (
                                            <div className="absolute -bottom-5 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setQuoteMessage(message.content)}
                                                    className="text-gray-400 hover:text-purple-600 flex items-center gap-1 scale-75 origin-right"
                                                    title="生成金句卡片"
                                                >
                                                    <Share2 size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {message.role === "user" && (
                                        <div className="w-9 h-9 rounded bg-gray-300 flex-shrink-0 flex items-center justify-center overflow-hidden">
                                            <User className="text-gray-600" size={20} />
                                        </div>
                                    )}
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex gap-3">
                                    <div className={`w-9 h-9 rounded flex items-center justify-center text-white text-xs font-bold ${activePersona.avatarColor}`}>
                                        {activePersona.icon}
                                    </div>
                                    <div className="bg-white px-4 py-2 rounded-[4px] shadow-sm flex items-center gap-1">
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="bg-[#f5f5f5] border-t border-[#e7e7e7] p-4 z-20">
                            <div className="max-w-4xl mx-auto flex flex-col gap-2">
                                {/* Toolbar */}
                                <div className="flex gap-4 text-gray-500 px-2">
                                    <Smile size={20} className="hidden md:block hover:text-gray-700 cursor-pointer" />
                                    <ImageIcon size={20} className="hover:text-gray-700 cursor-pointer" />
                                    <FileText size={20} className="hidden md:block hover:text-gray-700 cursor-pointer" />
                                </div>

                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex items-center p-2 focus-within:ring-1 focus-within:ring-green-500 transition-shadow">
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Type a message..."
                                        className="flex-1 bg-transparent px-2 py-2 outline-none text-black min-w-0"
                                        disabled={isLoading}
                                    />
                                    <button
                                        onClick={handleSend}
                                        disabled={isLoading || !input.trim()}
                                        className={`p-2 rounded-lg transition-colors flex-shrink-0 ${input.trim()
                                            ? "bg-[#07c160] text-white shadow-sm hover:bg-[#06ad56]"
                                            : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                            }`}
                                    >
                                        <Send size={18} />
                                    </button>
                                </div>
                                <div className="text-center text-xs text-gray-400 mt-1">
                                    AI generated content may be inaccurate.
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Mobile Menu Drawer (Common for both modes) */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-[60] flex">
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

            {/* Quote Card Modal (Only visible in Classic Mode logic, conceptually) */}
            {quoteMessage && !isGalgameMode && (
                <QuoteCard
                    text={quoteMessage}
                    persona={activePersona}
                    onClose={() => setQuoteMessage(null)}
                />
            )}
        </div>
    );
}

