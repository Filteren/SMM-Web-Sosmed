"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    MessageSquare,
    Search,
    Bot,
    UserCheck,
    CheckCircle2,
    Send,
    Phone,
    RefreshCw,
    MoreHorizontal,
    X,
    Loader2,
    MessageCircle,
    XCircle,
    Globe,
    Smartphone,
    Filter,
    TrendingUp,
    Clock,
    Zap,
    Shield,
    Brain,
    Sparkles,
    AlertTriangle,
    ArrowRight,
    Settings,
    BarChart3,
    Star,
    ThumbsUp,
    ThumbsDown,
    Volume2,
    VolumeX,
    Maximize2,
    Minimize2,
    Copy,
    ExternalLink,
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";
import Link from "next/link";

interface ChatMessage {
    id: string;
    role: "USER" | "BOT" | "ADMIN";
    content: string;
    createdAt: string;
}

interface ChatSession {
    id: string;
    type: "WHATSAPP" | "WEBSITE_WIDGET" | "MANUAL";
    userPhone: string;
    userName: string | null;
    orderId: string | null;
    status: "BOT_HANDLING" | "HUMAN_NEEDED" | "RESOLVED" | "CLOSED";
    category: string;
    lastIntent: string | null;
    isComplaint: boolean;
    priority: number;
    summary: string | null;
    aiModel: string;
    takenByAdmin: string | null;
    sentiment: string | null;
    visitorId: string | null;
    createdAt: string;
    updatedAt: string;
    closedAt: string | null;
    messages: ChatMessage[];
    _count: { messages: number };
}

interface Stats {
    byStatus: Record<string, number>;
    complaints: number;
}

interface QuickReply {
    id: string;
    title: string;
    content: string;
    shortcut: string | null;
    category: string | null;
    isActive: boolean;
}

const statusConfig: Record<string, { label: string; color: string; bgColor: string; dotColor: string; icon: React.ReactNode }> = {
    BOT_HANDLING: { label: "Bot Aktif", color: "text-blue-600", bgColor: "bg-blue-50", dotColor: "bg-blue-500", icon: <Bot className="h-3 w-3" /> },
    HUMAN_NEEDED: { label: "Perlu Admin", color: "text-orange-600", bgColor: "bg-orange-50", dotColor: "bg-orange-500", icon: <UserCheck className="h-3 w-3" /> },
    RESOLVED: { label: "Selesai", color: "text-green-600", bgColor: "bg-green-50", dotColor: "bg-green-500", icon: <CheckCircle2 className="h-3 w-3" /> },
    CLOSED: { label: "Ditutup", color: "text-gray-600", bgColor: "bg-gray-50", dotColor: "bg-gray-400", icon: <XCircle className="h-3 w-3" /> },
};

const categoryLabels: Record<string, { label: string; emoji: string }> = {
    ORDER_INQUIRY: { label: "Order", emoji: "📦" },
    PAYMENT_REMINDER: { label: "Bayar", emoji: "💳" },
    ORDER_UPDATE: { label: "Update", emoji: "🔄" },
    COMPLAINT: { label: "Komplain", emoji: "⚠️" },
    PRE_SALES: { label: "Pre-Sales", emoji: "🛒" },
    GENERAL: { label: "Umum", emoji: "💬" },
};

const recommendedFeatures = [
    {
        title: "Quick Replies",
        description: "Template pesan cepat untuk respons standar",
        icon: Zap,
        href: "/dashboard/chatbot/settings",
        color: "from-amber-500 to-orange-600",
    },
    {
        title: "Auto Escalation",
        description: "Otomatis eskalasi ke admin berdasarkan keyword",
        icon: Shield,
        href: "/dashboard/chatbot/settings",
        color: "from-red-500 to-pink-600",
    },
    {
        title: "AI Training",
        description: "Latih bot dengan FAQ dan knowledge base",
        icon: Brain,
        href: "/dashboard/chatbot/prompts",
        color: "from-violet-500 to-purple-600",
    },
    {
        title: "Analytics",
        description: "Analisis performa dan response time",
        icon: BarChart3,
        href: "/dashboard/chatbot/analytics",
        color: "from-emerald-500 to-teal-600",
    },
];

// Mock Quick Replies fallback (same structure as database)
const mockQuickReplies: QuickReply[] = [
    { id: "qr1", title: "👋 Salam", content: "Halo kak! 👋 Terima kasih sudah menghubungi NextGen SMM. Ada yang bisa saya bantu?", shortcut: "/salam", category: "greeting", isActive: true },
    { id: "qr2", title: "💰 Harga IG", content: "Berikut daftar harga layanan Instagram kami:\n\n📱 Followers: 1000 = Rp 50.000\n❤️ Likes: 1000 = Rp 25.000\n\nUntuk info lebih lengkap, kunjungi website kami!", shortcut: "/harga", category: "pricing", isActive: true },
    { id: "qr3", title: "📝 Cara Order", content: "Cara order sangat mudah kak:\n1️⃣ Kunjungi website kami\n2️⃣ Pilih layanan\n3️⃣ Masukkan link akun\n4️⃣ Bayar & selesai!", shortcut: "/order", category: "order", isActive: true },
    { id: "qr4", title: "📦 Cek Status", content: "Untuk cek status pesanan, berikan nomor invoice ke saya, akan saya bantu cek!", shortcut: "/status", category: "status", isActive: true },
    { id: "qr5", title: "🛡️ Garansi", content: "Tenang kak, semua layanan kami bergaransi! Garansi Refill 30 hari & Support 24/7.", shortcut: "/garansi", category: "warranty", isActive: true },
    { id: "qr6", title: "🙏 Terima Kasih", content: "Terima kasih sudah berbelanja di NextGen SMM! 🙏✨ Sampai jumpa di pesanan berikutnya!", shortcut: "/thanks", category: "closing", isActive: true },
    { id: "qr7", title: "🎉 Promo", content: "🎉 PROMO SPESIAL! Diskon 20% untuk semua layanan Instagram. Buruan order!", shortcut: "/promo", category: "promo", isActive: true },
    { id: "qr8", title: "💳 Pembayaran", content: "Pembayaran bisa via Transfer Bank (BCA, BNI, BRI, Mandiri) atau E-Wallet (GoPay, OVO, DANA).", shortcut: "/bayar", category: "faq", isActive: true },
];

export default function ChatbotLivePage() {
    const [sessions, setSessions] = useState<ChatSession[]>([]);
    const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("all");
    const [sourceFilter, setSourceFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [messageInput, setMessageInput] = useState("");
    const [sending, setSending] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [expanded, setExpanded] = useState(false);
    const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);
    const [showQuickReplies, setShowQuickReplies] = useState(true);

    const fetchSessions = useCallback(async () => {
        try {
            const params = new URLSearchParams({ limit: "50" });
            if (statusFilter !== "all") {
                if (statusFilter === "complaints") {
                    params.set("isComplaint", "true");
                } else {
                    params.set("status", statusFilter);
                }
            }

            const res = await fetch(`/api/chatbot/sessions?${params}`);
            if (res.ok) {
                const data = await res.json();
                setSessions(data.sessions);
                setStats(data.stats);
            }
        } catch (error) {
            console.error("Failed to fetch sessions:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        fetchSessions();
        fetchQuickReplies();
        const interval = setInterval(fetchSessions, 10000);
        return () => clearInterval(interval);
    }, [fetchSessions]);

    const fetchQuickReplies = async () => {
        try {
            const res = await fetch("/api/chatbot/quick-replies");
            if (res.ok) {
                const data = await res.json();
                // Filter only active replies
                setQuickReplies(data.filter((r: QuickReply) => r.isActive));
            } else {
                // Fallback to mock data
                setQuickReplies(mockQuickReplies.filter(r => r.isActive));
            }
        } catch (error) {
            console.error("Failed to fetch quick replies:", error);
            setQuickReplies(mockQuickReplies.filter(r => r.isActive));
        }
    };

    const handleQuickReply = (content: string) => {
        setMessageInput(content);
    };

    const handleRefresh = () => {
        setRefreshing(true);
        fetchSessions();
    };

    const loadSessionDetail = async (sessionId: string) => {
        try {
            const res = await fetch(`/api/chatbot/sessions/${sessionId}`);
            if (res.ok) {
                const data = await res.json();
                setSelectedSession(data.session);
            }
        } catch (error) {
            console.error("Failed to load session:", error);
            toast.error("Gagal memuat detail chat");
        }
    };

    const handleSendMessage = async () => {
        if (!selectedSession || !messageInput.trim()) return;

        setSending(true);
        try {
            const res = await fetch(`/api/chatbot/sessions/${selectedSession.id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: messageInput.trim() }),
            });

            if (res.ok) {
                setMessageInput("");
                loadSessionDetail(selectedSession.id);
                toast.success("Pesan terkirim");
            } else {
                toast.error("Gagal mengirim pesan");
            }
        } catch {
            toast.error("Terjadi kesalahan");
        } finally {
            setSending(false);
        }
    };

    const handleTakeover = async () => {
        if (!selectedSession) return;

        try {
            const res = await fetch(`/api/chatbot/sessions/${selectedSession.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "takeover" }),
            });

            if (res.ok) {
                toast.success("Chat diambil alih");
                loadSessionDetail(selectedSession.id);
                fetchSessions();
            }
        } catch {
            toast.error("Gagal mengambil alih chat");
        }
    };

    const handleRelease = async () => {
        if (!selectedSession) return;

        try {
            const res = await fetch(`/api/chatbot/sessions/${selectedSession.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "release" }),
            });

            if (res.ok) {
                toast.success("Chat dikembalikan ke bot");
                loadSessionDetail(selectedSession.id);
                fetchSessions();
            }
        } catch {
            toast.error("Gagal melepas chat");
        }
    };

    const handleClose = async () => {
        if (!selectedSession) return;

        try {
            const res = await fetch(`/api/chatbot/sessions/${selectedSession.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "close" }),
            });

            if (res.ok) {
                toast.success("Chat ditutup");
                setSelectedSession(null);
                fetchSessions();
            }
        } catch {
            toast.error("Gagal menutup chat");
        }
    };

    // Filter sessions by source and search
    const filteredSessions = sessions.filter((s) => {
        // Source filter
        if (sourceFilter === "widget" && s.type !== "WEBSITE_WIDGET") return false;
        if (sourceFilter === "whatsapp" && s.type !== "WHATSAPP") return false;

        // Search filter
        if (!search) return true;
        return (
            s.userPhone.includes(search) ||
            s.userName?.toLowerCase().includes(search.toLowerCase()) ||
            s.orderId?.toLowerCase().includes(search.toLowerCase())
        );
    });

    // Count by source
    const widgetCount = sessions.filter(s => s.type === "WEBSITE_WIDGET").length;
    const whatsappCount = sessions.filter(s => s.type === "WHATSAPP").length;

    const activeCount = stats?.byStatus?.BOT_HANDLING || 0;
    const humanNeeded = stats?.byStatus?.HUMAN_NEEDED || 0;
    const complaintCount = stats?.complaints || 0;
    const resolvedCount = stats?.byStatus?.RESOLVED || 0;
    const totalActive = activeCount + humanNeeded;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="text-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-muted-foreground">Memuat percakapan...</p>
                </div>
            </div>
        );
    }

    return (
        <TooltipProvider>
            <div className="space-y-6 pb-10">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                            <MessageSquare className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">Live Chat Monitor</h1>
                            <p className="text-muted-foreground text-sm">
                                Pantau semua percakapan Widget & WhatsApp real-time
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setSoundEnabled(!soundEnabled)}
                                >
                                    {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Notifikasi Suara</TooltipContent>
                        </Tooltip>
                        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
                            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
                            Refresh
                        </Button>
                        <Link href="/dashboard/chatbot/settings">
                            <Button variant="outline" size="icon">
                                <Settings className="h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Stats Cards - Modern Design */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                        <Card className="relative overflow-hidden border-0 shadow-lg">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-600" />
                            <CardContent className="p-5 relative text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-blue-100 text-xs font-medium uppercase tracking-wider">Chat Aktif</p>
                                        <p className="text-3xl font-bold mt-1">{totalActive}</p>
                                        <p className="text-blue-200 text-xs mt-1">{activeCount} bot • {humanNeeded} admin</p>
                                    </div>
                                    <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                                        <MessageCircle className="h-6 w-6" />
                                    </div>
                                </div>
                                <Progress value={(activeCount / Math.max(totalActive, 1)) * 100} className="h-1 mt-3 bg-white/20" />
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                        <Card className="relative overflow-hidden border-0 shadow-lg">
                            <div className="absolute inset-0 bg-gradient-to-br from-amber-500 to-orange-600" />
                            <CardContent className="p-5 relative text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-amber-100 text-xs font-medium uppercase tracking-wider">Perlu Respons</p>
                                        <p className="text-3xl font-bold mt-1">{humanNeeded}</p>
                                        <p className="text-amber-200 text-xs mt-1">Menunggu admin</p>
                                    </div>
                                    <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                                        <UserCheck className="h-6 w-6" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                        <Card className="relative overflow-hidden border-0 shadow-lg">
                            <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-rose-600" />
                            <CardContent className="p-5 relative text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-red-100 text-xs font-medium uppercase tracking-wider">Komplain</p>
                                        <p className="text-3xl font-bold mt-1">{complaintCount}</p>
                                        <p className="text-red-200 text-xs mt-1">Perlu perhatian</p>
                                    </div>
                                    <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                                        <AlertTriangle className="h-6 w-6" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                        <Card className="relative overflow-hidden border-0 shadow-lg">
                            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-teal-600" />
                            <CardContent className="p-5 relative text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-emerald-100 text-xs font-medium uppercase tracking-wider">Selesai</p>
                                        <p className="text-3xl font-bold mt-1">{resolvedCount}</p>
                                        <p className="text-emerald-200 text-xs mt-1">Hari ini</p>
                                    </div>
                                    <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                                        <CheckCircle2 className="h-6 w-6" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Main Content */}
                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Session List */}
                    <Card className="lg:col-span-1 overflow-hidden">
                        <CardHeader className="pb-3 bg-muted/30">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base font-semibold">Daftar Chat</CardTitle>
                                <Badge variant="secondary" className="font-mono">{filteredSessions.length}</Badge>
                            </div>
                            <div className="relative mt-2">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Cari nomor/nama..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9 h-9 bg-background"
                                />
                            </div>
                        </CardHeader>

                        {/* Source Filter Tabs - NEW */}
                        <div className="border-b">
                            <Tabs value={sourceFilter} onValueChange={setSourceFilter}>
                                <TabsList className="w-full h-11 rounded-none bg-transparent border-0 p-0">
                                    <TabsTrigger
                                        value="all"
                                        className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-full gap-2"
                                    >
                                        <Filter className="h-3.5 w-3.5" />
                                        <span>Semua</span>
                                        <Badge variant="secondary" className="text-[10px] px-1.5">{sessions.length}</Badge>
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="widget"
                                        className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-violet-500 data-[state=active]:bg-transparent h-full gap-2"
                                    >
                                        <Globe className="h-3.5 w-3.5" />
                                        <span>Widget</span>
                                        <Badge variant="secondary" className="text-[10px] px-1.5 bg-violet-100 text-violet-700">{widgetCount}</Badge>
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="whatsapp"
                                        className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent h-full gap-2"
                                    >
                                        <Smartphone className="h-3.5 w-3.5" />
                                        <span>WA</span>
                                        <Badge variant="secondary" className="text-[10px] px-1.5 bg-green-100 text-green-700">{whatsappCount}</Badge>
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>

                        {/* Status Filter */}
                        <div className="px-3 py-2 border-b bg-muted/20">
                            <div className="flex gap-1">
                                {[
                                    { value: "all", label: "Semua" },
                                    { value: "BOT_HANDLING", label: "Bot" },
                                    { value: "HUMAN_NEEDED", label: "Admin" },
                                    { value: "complaints", label: "⚠️" },
                                ].map((item) => (
                                    <Button
                                        key={item.value}
                                        variant={statusFilter === item.value ? "default" : "ghost"}
                                        size="sm"
                                        className="h-7 text-xs flex-1"
                                        onClick={() => setStatusFilter(item.value)}
                                    >
                                        {item.label}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <CardContent className="p-0">
                            <ScrollArea className="h-[450px]">
                                {filteredSessions.length === 0 ? (
                                    <div className="p-8 text-center text-muted-foreground">
                                        <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-20" />
                                        <p className="font-medium">Tidak ada chat</p>
                                        <p className="text-sm">Belum ada percakapan yang sesuai filter</p>
                                    </div>
                                ) : (
                                    <div className="divide-y">
                                        {filteredSessions.map((session) => {
                                            const status = statusConfig[session.status] || statusConfig.BOT_HANDLING;
                                            const category = categoryLabels[session.category] || { label: session.category, emoji: "💬" };
                                            const lastMessage = session.messages?.[0];
                                            const isWidget = session.type === "WEBSITE_WIDGET";

                                            return (
                                                <motion.div
                                                    key={session.id}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    whileHover={{ backgroundColor: "var(--muted)" }}
                                                    className={`p-3 cursor-pointer transition-colors ${selectedSession?.id === session.id ? "bg-primary/5 border-l-2 border-l-primary" : ""
                                                        }`}
                                                    onClick={() => loadSessionDetail(session.id)}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <div className="relative">
                                                            <Avatar className="h-10 w-10">
                                                                <AvatarFallback className={`font-semibold ${isWidget ? "bg-violet-100 text-violet-700" : "bg-green-100 text-green-700"
                                                                    }`}>
                                                                    {isWidget ? "🌐" : (session.userName || session.userPhone.slice(-2)).slice(0, 2).toUpperCase()}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-background ${status.dotColor}`} />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <p className="font-medium text-sm truncate">
                                                                    {session.userName || (isWidget ? "Widget Visitor" : session.userPhone)}
                                                                </p>
                                                                <span className="text-[10px] text-muted-foreground shrink-0">
                                                                    {formatDistanceToNow(new Date(session.updatedAt), { locale: id, addSuffix: false })}
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                                                                {lastMessage?.content || "Belum ada pesan"}
                                                            </p>
                                                            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                                                                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 ${isWidget ? "bg-violet-50 text-violet-700 border-violet-200" : "bg-green-50 text-green-700 border-green-200"
                                                                    }`}>
                                                                    {isWidget ? "🌐 Widget" : "📱 WA"}
                                                                </Badge>
                                                                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 ${status.bgColor} ${status.color} border-0`}>
                                                                    {status.label}
                                                                </Badge>
                                                                {session.isComplaint && (
                                                                    <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-5">
                                                                        ⚠️
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                )}
                            </ScrollArea>
                        </CardContent>
                    </Card>

                    {/* Chat Detail */}
                    <Card className={`lg:col-span-2 overflow-hidden flex flex-col ${expanded ? "fixed inset-4 z-50 bg-background" : "min-h-[600px]"}`}>
                        {selectedSession ? (
                            <>
                                <CardHeader className="pb-3 border-b bg-muted/30">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-11 w-11">
                                                <AvatarFallback className={`font-semibold text-lg ${selectedSession.type === "WEBSITE_WIDGET" ? "bg-violet-100 text-violet-700" : "bg-green-100 text-green-700"
                                                    }`}>
                                                    {selectedSession.type === "WEBSITE_WIDGET" ? "🌐" : (selectedSession.userName || selectedSession.userPhone.slice(-2)).slice(0, 2).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-semibold">{selectedSession.userName || (selectedSession.type === "WEBSITE_WIDGET" ? "Widget Visitor" : selectedSession.userPhone)}</p>
                                                    <Badge variant="outline" className={`text-[10px] ${selectedSession.type === "WEBSITE_WIDGET" ? "bg-violet-50 text-violet-700" : "bg-green-50 text-green-700"
                                                        }`}>
                                                        {selectedSession.type === "WEBSITE_WIDGET" ? "Widget" : "WhatsApp"}
                                                    </Badge>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <Phone className="h-3 w-3" />
                                                    {selectedSession.userPhone}
                                                    {selectedSession.orderId && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="font-mono">{selectedSession.orderId}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            {selectedSession.takenByAdmin ? (
                                                <Button size="sm" variant="outline" onClick={handleRelease}>
                                                    <Bot className="h-4 w-4 mr-1" />
                                                    Lepas
                                                </Button>
                                            ) : (
                                                <Button size="sm" className="bg-gradient-to-r from-violet-600 to-purple-600" onClick={handleTakeover}>
                                                    <UserCheck className="h-4 w-4 mr-1" />
                                                    Ambil Alih
                                                </Button>
                                            )}
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button size="icon" variant="ghost">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem>
                                                        <Copy className="h-4 w-4 mr-2" />
                                                        Copy Chat
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem onClick={handleClose} className="text-destructive">
                                                        <XCircle className="h-4 w-4 mr-2" />
                                                        Tutup Chat
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button size="icon" variant="ghost" onClick={() => setExpanded(!expanded)}>
                                                        {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>{expanded ? "Minimize" : "Maximize"}</TooltipContent>
                                            </Tooltip>
                                            <Button size="icon" variant="ghost" onClick={() => setSelectedSession(null)}>
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>

                                {/* Messages */}
                                <ScrollArea className="flex-1 p-4">
                                    <div className="space-y-3">
                                        {selectedSession.messages?.map((msg) => (
                                            <motion.div
                                                key={msg.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className={`flex ${msg.role === "USER" ? "justify-start" : "justify-end"}`}
                                            >
                                                <div
                                                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${msg.role === "USER"
                                                        ? "bg-muted"
                                                        : msg.role === "ADMIN"
                                                            ? "bg-gradient-to-r from-orange-100 to-amber-100 text-orange-900"
                                                            : "bg-gradient-to-r from-violet-600 to-purple-600 text-white"
                                                        }`}
                                                >
                                                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                                    <p className={`text-[10px] mt-1 flex items-center gap-1 ${msg.role === "USER" ? "text-muted-foreground" : "opacity-70"
                                                        }`}>
                                                        {msg.role === "BOT" && "🤖 Bot"}
                                                        {msg.role === "ADMIN" && "👤 Admin"}
                                                        <span>•</span>
                                                        {new Date(msg.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </ScrollArea>

                                {/* Message Input - Fixed at bottom */}
                                <div className="p-3 md:p-4 border-t bg-muted/20 space-y-2 mt-auto">
                                    {/* Quick Replies */}
                                    {quickReplies.length > 0 && (
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <button
                                                    onClick={() => setShowQuickReplies(!showQuickReplies)}
                                                    className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                                                >
                                                    <Zap className="h-3.5 w-3.5" />
                                                    Quick Replies
                                                    <Badge variant="secondary" className="text-[10px] px-1.5">{quickReplies.length}</Badge>
                                                </button>
                                            </div>
                                            <AnimatePresence>
                                                {showQuickReplies && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: "auto" }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <ScrollArea className="w-full">
                                                            <div className="flex gap-2 pb-2">
                                                                {quickReplies.slice(0, 8).map((reply) => (
                                                                    <motion.button
                                                                        key={reply.id}
                                                                        whileHover={{ scale: 1.02 }}
                                                                        whileTap={{ scale: 0.98 }}
                                                                        onClick={() => handleQuickReply(reply.content)}
                                                                        className="shrink-0 px-3 py-1.5 rounded-full bg-primary/10 hover:bg-primary/20 border border-primary/20 text-xs font-medium text-primary transition-colors"
                                                                    >
                                                                        {reply.title}
                                                                    </motion.button>
                                                                ))}
                                                            </div>
                                                        </ScrollArea>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )}

                                    {/* Input Area */}
                                    <div className="flex gap-2">
                                        <Textarea
                                            placeholder="Ketik pesan sebagai admin..."
                                            value={messageInput}
                                            onChange={(e) => setMessageInput(e.target.value)}
                                            className="min-h-[50px] md:min-h-[60px] resize-none bg-background text-sm"
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter" && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSendMessage();
                                                }
                                            }}
                                        />
                                        <Button
                                            onClick={handleSendMessage}
                                            disabled={sending || !messageInput.trim()}
                                            className="h-auto px-3 md:px-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                                        >
                                            {sending ? (
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                            ) : (
                                                <Send className="h-5 w-5" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-[580px] text-muted-foreground p-8">
                                <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center mb-6">
                                    <MessageSquare className="h-10 w-10 text-violet-600" />
                                </div>
                                <p className="text-xl font-semibold text-foreground">Pilih Percakapan</p>
                                <p className="text-sm text-center mt-2 max-w-xs">Klik salah satu chat di daftar sebelah kiri untuk melihat detail percakapan</p>

                                {/* Feature Recommendations */}
                                <div className="mt-8 w-full max-w-md">
                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 text-center">Fitur yang Direkomendasikan</p>
                                    <div className="grid grid-cols-2 gap-3">
                                        {recommendedFeatures.map((feature) => (
                                            <Link key={feature.title} href={feature.href}>
                                                <motion.div
                                                    whileHover={{ scale: 1.02, y: -2 }}
                                                    className="p-3 rounded-xl border bg-card hover:shadow-md transition-all cursor-pointer"
                                                >
                                                    <div className={`h-8 w-8 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center mb-2`}>
                                                        <feature.icon className="h-4 w-4 text-white" />
                                                    </div>
                                                    <p className="font-medium text-xs">{feature.title}</p>
                                                    <p className="text-[10px] text-muted-foreground mt-0.5">{feature.description}</p>
                                                </motion.div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </TooltipProvider>
    );
}
