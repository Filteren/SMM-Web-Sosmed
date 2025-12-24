"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    MessageCircle,
    X,
    Send,
    Loader2,
    Bot,
    Sparkles,
    Minimize2,
    User,
} from "lucide-react";

interface Message {
    id: string;
    role: "user" | "bot";
    content: string;
    timestamp: Date;
}

interface ChatWidgetProps {
    position?: "bottom-right" | "bottom-left";
}

export function ChatWidget({ position = "bottom-right" }: ChatWidgetProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [hasNewMessage, setHasNewMessage] = useState(false);
    const [visitorId, setVisitorId] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Generate or retrieve visitor ID
    useEffect(() => {
        const stored = localStorage.getItem("chatWidgetVisitorId");
        if (stored) {
            setVisitorId(stored);
        } else {
            const newId = `visitor_${Date.now()}_${Math.random().toString(36).substring(7)}`;
            localStorage.setItem("chatWidgetVisitorId", newId);
            setVisitorId(newId);
        }
    }, []);

    // Initial greeting
    useEffect(() => {
        if (isOpen && messages.length === 0) {
            setMessages([
                {
                    id: "welcome",
                    role: "bot",
                    content: "Halo! 👋 Selamat datang di NextGen SMM Panel. Ada yang bisa saya bantu? Silakan tanya tentang layanan, harga, atau cara order.",
                    timestamp: new Date(),
                },
            ]);
        }
    }, [isOpen, messages.length]);

    // Scroll to bottom on new message
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input.trim(),
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch("/api/chatbot/widget", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userMessage.content,
                    visitorId: visitorId,
                }),
            });

            if (res.ok) {
                const data = await res.json();
                setMessages((prev) => [
                    ...prev,
                    {
                        id: Date.now().toString() + "-bot",
                        role: "bot",
                        content: data.response,
                        timestamp: new Date(),
                    },
                ]);
            } else {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: Date.now().toString() + "-error",
                        role: "bot",
                        content: "Maaf, terjadi kesalahan. Silakan coba lagi atau hubungi kami via WhatsApp.",
                        timestamp: new Date(),
                    },
                ]);
            }
        } catch {
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now().toString() + "-error",
                    role: "bot",
                    content: "Maaf, terjadi kesalahan koneksi. Silakan coba lagi.",
                    timestamp: new Date(),
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const positionClasses = position === "bottom-right" ? "right-6" : "left-6";

    return (
        <>
            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 20 }}
                        transition={{ type: "spring", damping: 25 }}
                        className={`fixed bottom-24 ${positionClasses} z-50 w-[360px] max-w-[calc(100vw-3rem)] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden`}
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-4 text-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                        <Bot className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">NextGen AI</h3>
                                        <p className="text-xs text-white/80 flex items-center gap-1">
                                            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                                            Online - Siap membantu
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="text-white hover:bg-white/20 h-8 w-8"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <Minimize2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Messages */}
                        <ScrollArea className="h-[300px] p-4" ref={scrollRef}>
                            <div className="space-y-4">
                                {messages.map((msg) => (
                                    <motion.div
                                        key={msg.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                                    >
                                        <div className="flex items-end gap-2 max-w-[85%]">
                                            {msg.role === "bot" && (
                                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center shrink-0">
                                                    <Sparkles className="h-3 w-3 text-white" />
                                                </div>
                                            )}
                                            <div
                                                className={`rounded-2xl px-4 py-2 ${msg.role === "user"
                                                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-br-sm"
                                                    : "bg-gray-100 text-gray-800 rounded-bl-sm"
                                                    }`}
                                            >
                                                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                            </div>
                                            {msg.role === "user" && (
                                                <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center shrink-0">
                                                    <User className="h-3 w-3 text-gray-600" />
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                                {loading && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="flex items-center gap-2"
                                    >
                                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
                                            <Sparkles className="h-3 w-3 text-white" />
                                        </div>
                                        <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-2">
                                            <div className="flex gap-1">
                                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        </ScrollArea>

                        {/* Input */}
                        <div className="p-4 border-t bg-gray-50">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    handleSend();
                                }}
                                className="flex gap-2"
                            >
                                <Input
                                    placeholder="Ketik pesan..."
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    className="flex-1 bg-white border-gray-200 focus:border-violet-400 rounded-xl"
                                    disabled={loading}
                                />
                                <Button
                                    type="submit"
                                    size="icon"
                                    disabled={loading || !input.trim()}
                                    className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl"
                                >
                                    {loading ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Send className="h-4 w-4" />
                                    )}
                                </Button>
                            </form>
                            <p className="text-[10px] text-center text-muted-foreground mt-2">
                                AI-powered by NextGen SMM Panel
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Button */}
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 15, delay: 0.5 }}
                className={`fixed bottom-6 ${positionClasses} z-50`}
            >
                <Button
                    onClick={() => {
                        setIsOpen(!isOpen);
                        setHasNewMessage(false);
                    }}
                    className={`h-14 w-14 rounded-full shadow-lg ${isOpen
                        ? "bg-gray-600 hover:bg-gray-700"
                        : "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
                        }`}
                >
                    <AnimatePresence mode="wait">
                        {isOpen ? (
                            <motion.div
                                key="close"
                                initial={{ rotate: -90, opacity: 0 }}
                                animate={{ rotate: 0, opacity: 1 }}
                                exit={{ rotate: 90, opacity: 0 }}
                            >
                                <X className="h-6 w-6" />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="open"
                                initial={{ rotate: 90, opacity: 0 }}
                                animate={{ rotate: 0, opacity: 1 }}
                                exit={{ rotate: -90, opacity: 0 }}
                            >
                                <MessageCircle className="h-6 w-6" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Button>

                {/* Notification Badge */}
                {hasNewMessage && !isOpen && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                    >
                        <span className="text-[10px] text-white font-bold">1</span>
                    </motion.div>
                )}

                {/* Tooltip */}
                {!isOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1 }}
                        className={`absolute bottom-2 ${position === "bottom-right" ? "right-16" : "left-16"} bg-white rounded-lg shadow-lg px-3 py-2 whitespace-nowrap`}
                    >
                        <p className="text-sm font-medium text-gray-800">Ada pertanyaan? 💬</p>
                        <div className={`absolute top-1/2 -translate-y-1/2 ${position === "bottom-right" ? "right-[-6px]" : "left-[-6px]"} w-3 h-3 bg-white rotate-45`} />
                    </motion.div>
                )}
            </motion.div>
        </>
    );
}

export default ChatWidget;
