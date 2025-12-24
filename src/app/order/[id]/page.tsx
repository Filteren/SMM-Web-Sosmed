"use client";

import { useState, useEffect, use, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Loader2,
    Sparkles,
    ArrowLeft,
    User,
    Phone,
    Target,
    CheckCircle2,
    AlertCircle,
    Clock,
    Zap,
    Shield,
    RefreshCw,
    ExternalLink,
    ChevronRight,
    BadgeCheck,
    XCircle,
    Minus,
    Plus,
    AlertTriangle,
    Star,
    Crown,
    Info,
    FileText,
    TrendingUp,
    Users,
    Heart,
    Gift,
    Flame,
} from "lucide-react";
import { toast } from "sonner";

interface ServiceData {
    id: number;
    providerId: number;
    name: string;
    platform: string;
    category: string;
    rateJual: string;
    minOrder: number;
    maxOrder: number;
    description: string | null;
    averageTime: string | null;
    refill: boolean;
    cancel: boolean;
    customNotes: string[] | null;
}

type LinkStatus = "idle" | "checking" | "valid" | "invalid" | "username";

const platformConfig: Record<string, {
    gradient: string;
    solidBg: string;
    solidColor: string;
    lightBg: string;
    icon: string;
    urlPattern: string;
    placeholder: string;
    urlPrefix: string;
    emoji: string;
}> = {
    INSTAGRAM: {
        gradient: "from-[#833AB4] via-[#FD1D1D] to-[#F77737]",
        solidBg: "bg-pink-500",
        solidColor: "text-pink-600",
        lightBg: "from-pink-50 via-purple-50 to-orange-50",
        icon: "📸",
        urlPattern: "instagram.com",
        placeholder: "username atau link postingan",
        urlPrefix: "https://www.instagram.com/",
        emoji: "📸",
    },
    TIKTOK: {
        gradient: "from-[#00f2ea] via-[#ff0050] to-[#00f2ea]",
        solidBg: "bg-gray-900",
        solidColor: "text-gray-900",
        lightBg: "from-gray-50 via-pink-50 to-cyan-50",
        icon: "🎵",
        urlPattern: "tiktok.com",
        placeholder: "@username atau link video",
        urlPrefix: "https://www.tiktok.com/@",
        emoji: "🎵",
    },
    FACEBOOK: {
        gradient: "from-[#1877F2] to-[#0C63D4]",
        solidBg: "bg-blue-600",
        solidColor: "text-blue-600",
        lightBg: "from-blue-50 to-indigo-50",
        icon: "👤",
        urlPattern: "facebook.com",
        placeholder: "username atau link halaman",
        urlPrefix: "https://www.facebook.com/",
        emoji: "👤",
    },
    YOUTUBE: {
        gradient: "from-[#FF0000] to-[#CC0000]",
        solidBg: "bg-red-600",
        solidColor: "text-red-600",
        lightBg: "from-red-50 to-orange-50",
        icon: "▶️",
        urlPattern: "youtube.com",
        placeholder: "@channel atau link video",
        urlPrefix: "https://www.youtube.com/@",
        emoji: "▶️",
    },
    TWITTER: {
        gradient: "from-[#1DA1F2] to-[#0C85D0]",
        solidBg: "bg-sky-500",
        solidColor: "text-sky-600",
        lightBg: "from-sky-50 to-blue-50",
        icon: "🐦",
        urlPattern: "twitter.com",
        placeholder: "@username atau link tweet",
        urlPrefix: "https://twitter.com/",
        emoji: "🐦",
    },
    TELEGRAM: {
        gradient: "from-[#0088cc] to-[#0077b5]",
        solidBg: "bg-blue-500",
        solidColor: "text-blue-600",
        lightBg: "from-blue-50 to-cyan-50",
        icon: "✈️",
        urlPattern: "t.me",
        placeholder: "@username atau link channel",
        urlPrefix: "https://t.me/",
        emoji: "✈️",
    },
    SPOTIFY: {
        gradient: "from-[#1DB954] to-[#1AA34A]",
        solidBg: "bg-green-500",
        solidColor: "text-green-600",
        lightBg: "from-green-50 to-emerald-50",
        icon: "🎧",
        urlPattern: "spotify.com",
        placeholder: "link track/artist",
        urlPrefix: "https://open.spotify.com/",
        emoji: "🎧",
    },
    SHOPEE: {
        gradient: "from-[#EE4D2D] to-[#D73211]",
        solidBg: "bg-orange-500",
        solidColor: "text-orange-600",
        lightBg: "from-orange-50 to-red-50",
        icon: "🛒",
        urlPattern: "shopee.co.id",
        placeholder: "link produk",
        urlPrefix: "https://shopee.co.id/",
        emoji: "🛒",
    },
};

export default function OrderPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();
    const [service, setService] = useState<ServiceData | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [recentOrders] = useState([
        { name: "Andi S.", service: "Followers", time: "2 menit lalu" },
        { name: "Budi P.", service: "Likes", time: "5 menit lalu" },
        { name: "Citra M.", service: "Views", time: "8 menit lalu" },
    ]);

    const [formData, setFormData] = useState({
        target: "",
        quantity: "",
        buyerName: "",
        whatsapp: "",
    });

    const [linkStatus, setLinkStatus] = useState<LinkStatus>("idle");
    const [generatedUrl, setGeneratedUrl] = useState<string>("");
    const [checklist, setChecklist] = useState({
        linkCorrect: false,
        accountPublic: false,
        termsAccepted: false,
    });

    useEffect(() => {
        fetchService();
    }, [resolvedParams.id]);

    async function fetchService() {
        setLoading(true);
        setError(null);

        try {
            const res = await fetch("/api/services/active");
            if (res.ok) {
                const services: ServiceData[] = await res.json();
                const found = services.find(
                    (s) => s.id === parseInt(resolvedParams.id) || s.providerId === parseInt(resolvedParams.id)
                );
                if (found) {
                    setService(found);
                    setFormData((prev) => ({
                        ...prev,
                        quantity: found.minOrder.toString(),
                    }));
                } else {
                    setError("Layanan tidak ditemukan");
                }
            } else {
                setError("Gagal memuat data layanan");
            }
        } catch {
            setError("Terjadi kesalahan");
        } finally {
            setLoading(false);
        }
    }

    const verifyAndGenerateLink = useCallback((input: string, platform: string) => {
        if (!input.trim()) {
            setLinkStatus("idle");
            setGeneratedUrl("");
            return;
        }

        setLinkStatus("checking");
        const config = platformConfig[platform] || platformConfig.INSTAGRAM;

        setTimeout(() => {
            const trimmedInput = input.trim();

            if (trimmedInput.startsWith("http://") || trimmedInput.startsWith("https://")) {
                if (trimmedInput.includes(config.urlPattern)) {
                    setLinkStatus("valid");
                    setGeneratedUrl(trimmedInput);
                } else {
                    setLinkStatus("invalid");
                    setGeneratedUrl("");
                }
            } else {
                const cleanUsername = trimmedInput.replace(/^@/, "").trim();
                if (cleanUsername.length > 0) {
                    const generated = config.urlPrefix + cleanUsername;
                    setGeneratedUrl(generated);
                    setLinkStatus("username");
                } else {
                    setLinkStatus("invalid");
                    setGeneratedUrl("");
                }
            }
        }, 400);
    }, []);

    useEffect(() => {
        if (service && formData.target) {
            verifyAndGenerateLink(formData.target, service.platform);
        }
    }, [formData.target, service, verifyAndGenerateLink]);

    function calculatePrice() {
        if (!service || !formData.quantity) return 0;
        const rate = parseFloat(service.rateJual);
        const qty = parseInt(formData.quantity) || 0;
        return (rate * qty) / 1000;
    }

    function formatCurrency(amount: number) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    }

    function adjustQuantity(delta: number) {
        const current = parseInt(formData.quantity) || service?.minOrder || 0;
        const step = service?.minOrder && service.minOrder >= 100 ? 100 : 50;
        const newVal = Math.max(service?.minOrder || 0, Math.min(service?.maxOrder || 0, current + (delta * step)));
        setFormData({ ...formData, quantity: newVal.toString() });
    }

    function validateForm() {
        if (!formData.target.trim()) {
            toast.error("Link/Username target wajib diisi");
            return false;
        }
        if (linkStatus === "invalid") {
            toast.error("Link tidak valid untuk platform ini");
            return false;
        }
        const qty = parseInt(formData.quantity);
        if (!qty || qty < (service?.minOrder || 0)) {
            toast.error(`Jumlah minimal adalah ${service?.minOrder?.toLocaleString()}`);
            return false;
        }
        if (qty > (service?.maxOrder || 0)) {
            toast.error(`Jumlah maksimal adalah ${service?.maxOrder?.toLocaleString()}`);
            return false;
        }
        if (!formData.whatsapp.trim()) {
            toast.error("Nomor WhatsApp wajib diisi");
            return false;
        }
        if (!checklist.linkCorrect || !checklist.accountPublic || !checklist.termsAccepted) {
            toast.error("Harap centang semua checklist verifikasi");
            return false;
        }
        return true;
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!service || !validateForm()) return;

        setSubmitting(true);

        try {
            const finalTarget = generatedUrl || formData.target.trim();

            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    serviceId: service.id,
                    target: finalTarget,
                    quantity: parseInt(formData.quantity),
                    buyerName: formData.buyerName.trim() || null,
                    whatsapp: formData.whatsapp.trim(),
                }),
            });

            const data = await res.json();

            if (res.ok && data.orderId) {
                toast.success("Order berhasil dibuat!");
                router.push(`/invoice/${data.orderId}`);
            } else {
                toast.error(data.error || "Gagal membuat order");
            }
        } catch {
            toast.error("Terjadi kesalahan");
        } finally {
            setSubmitting(false);
        }
    }

    const totalPrice = calculatePrice();
    const config = service ? platformConfig[service.platform] || platformConfig.INSTAGRAM : platformConfig.INSTAGRAM;
    const quantityNum = parseInt(formData.quantity || "0");
    const allChecked = checklist.linkCorrect && checklist.accountPublic && checklist.termsAccepted;

    // Parse customNotes (Catatan Pemesanan)
    const orderNotes = service?.customNotes || [];
    // Parse description (Deskripsi Layanan)
    const descriptionPoints = service?.description?.split(/[•\n]/).filter(p => p.trim()) || [];

    return (
        <div className={`min-h-screen bg-gradient-to-br ${config.lightBg}`}>
            {/* Decorative Elements */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-100/50 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-pink-100/50 rounded-full blur-3xl" />
            </div>

            {/* Header */}
            <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-gray-100 shadow-sm">
                <div className="container flex h-16 items-center justify-between">
                    <Link href="/" className="flex items-center gap-3 group">
                        <motion.div
                            whileHover={{ scale: 1.1, rotate: 10 }}
                            className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-200"
                        >
                            <Sparkles className="h-5 w-5 text-white" />
                        </motion.div>
                        <span className="font-bold text-xl">
                            <span className="text-gray-800">NextGen</span>
                            <span className="text-violet-600">SMM</span>
                        </span>
                    </Link>
                    <Button variant="ghost" size="sm" asChild className="text-gray-600 hover:text-gray-900">
                        <Link href="/" className="gap-2">
                            <ArrowLeft className="h-4 w-4" />
                            Kembali
                        </Link>
                    </Button>
                </div>
            </header>

            <main className="relative container py-8 md:py-12">
                {/* Loading */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className={`p-4 rounded-full ${config.solidBg}`}>
                            <Loader2 className="h-8 w-8 text-white animate-spin" />
                        </div>
                        <p className="text-gray-500 mt-4">Memuat data layanan...</p>
                    </div>
                )}

                {/* Error */}
                {error && !loading && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="max-w-md mx-auto"
                    >
                        <div className="p-8 rounded-3xl bg-white shadow-xl border border-red-100 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                                <AlertCircle className="h-8 w-8 text-red-500" />
                            </div>
                            <h3 className="text-xl font-semibold text-red-600 mb-2">{error}</h3>
                            <Button asChild className="mt-4">
                                <Link href="/">Kembali ke Beranda</Link>
                            </Button>
                        </div>
                    </motion.div>
                )}

                {/* Main Content */}
                {service && !loading && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="max-w-6xl mx-auto"
                    >
                        {/* Hero Section */}
                        <div className="text-center mb-8">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", damping: 10 }}
                                className="inline-block mb-4"
                            >
                                <div className="text-6xl drop-shadow-lg">{config.emoji}</div>
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 px-4"
                            >
                                {service.name}
                            </motion.h1>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                className="flex items-center justify-center gap-2 flex-wrap"
                            >
                                <span className={`px-4 py-1.5 rounded-full text-sm font-semibold ${config.solidBg} text-white shadow-lg`}>
                                    {service.platform}
                                </span>
                                {service.averageTime && (
                                    <span className="px-3 py-1.5 rounded-full text-sm font-medium bg-white border border-gray-200 text-gray-600 flex items-center gap-1.5 shadow-sm">
                                        <Clock className="h-3.5 w-3.5" />
                                        {service.averageTime}
                                    </span>
                                )}
                                {service.refill && (
                                    <span className="px-3 py-1.5 rounded-full text-sm font-medium bg-emerald-100 text-emerald-700 flex items-center gap-1.5">
                                        <RefreshCw className="h-3.5 w-3.5" />
                                        Garansi
                                    </span>
                                )}
                            </motion.div>
                        </div>

                        {/* Live Orders Ticker - New Feature */}
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="mb-6 p-3 rounded-xl bg-gradient-to-r from-violet-50 to-pink-50 border border-violet-100"
                        >
                            <div className="flex items-center gap-3 overflow-hidden">
                                <div className="flex items-center gap-2 shrink-0">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                    <span className="text-sm font-medium text-violet-700">Live Orders</span>
                                </div>
                                <div className="flex gap-6 animate-marquee">
                                    {recentOrders.map((order, i) => (
                                        <div key={i} className="flex items-center gap-2 text-sm text-gray-600 shrink-0">
                                            <Heart className="h-3.5 w-3.5 text-pink-500" />
                                            <span className="font-medium">{order.name}</span>
                                            <span className="text-gray-400">order {order.service}</span>
                                            <span className="text-gray-400">•</span>
                                            <span className="text-gray-400">{order.time}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                        <div className="grid lg:grid-cols-5 gap-6">
                            {/* Form Section - 3 cols */}
                            <div className="lg:col-span-3 space-y-5">
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    {/* Target Card */}
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.4 }}
                                        className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100"
                                    >
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className={`p-2.5 rounded-xl ${config.solidBg} shadow-lg`}>
                                                <Target className="h-5 w-5 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-gray-800 text-lg">Target Pesanan</h3>
                                                <p className="text-sm text-gray-500">Masukkan link atau username akun target</p>
                                            </div>
                                        </div>

                                        <div className="relative">
                                            <Input
                                                placeholder={config.placeholder}
                                                value={formData.target}
                                                onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                                                className="h-14 text-lg bg-gray-50 border-gray-200 focus:border-violet-400 focus:ring-violet-100 rounded-xl pl-4 pr-12"
                                                required
                                            />
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                                <AnimatePresence mode="wait">
                                                    {linkStatus === "checking" && (
                                                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                                                            <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                                                        </motion.div>
                                                    )}
                                                    {linkStatus === "valid" && (
                                                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                                                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                                        </motion.div>
                                                    )}
                                                    {linkStatus === "username" && (
                                                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                                                            <BadgeCheck className="h-5 w-5 text-blue-500" />
                                                        </motion.div>
                                                    )}
                                                    {linkStatus === "invalid" && (
                                                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                                                            <XCircle className="h-5 w-5 text-red-500" />
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </div>

                                        {/* Verification Preview */}
                                        <AnimatePresence>
                                            {linkStatus === "username" && generatedUrl && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: "auto" }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="mt-4"
                                                >
                                                    <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100">
                                                        <CheckCircle2 className="h-5 w-5 text-blue-500 shrink-0" />
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-blue-700">Verifikasi Target:</p>
                                                            <p className="text-xs text-blue-600 truncate">{generatedUrl}</p>
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            className="border-blue-200 text-blue-600 hover:bg-blue-100"
                                                            onClick={() => window.open(generatedUrl, "_blank")}
                                                        >
                                                            <ExternalLink className="h-4 w-4 mr-1" />
                                                            Cek
                                                        </Button>
                                                    </div>
                                                </motion.div>
                                            )}
                                            {linkStatus === "invalid" && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: "auto" }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="mt-4"
                                                >
                                                    <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-100">
                                                        <AlertTriangle className="h-5 w-5 text-red-500" />
                                                        <p className="text-sm text-red-600">Link tidak valid untuk {service.platform}</p>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>

                                    {/* Quantity Card */}
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.5 }}
                                        className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100"
                                    >
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 rounded-xl bg-violet-500 shadow-lg">
                                                    <TrendingUp className="h-5 w-5 text-white" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-800 text-lg">Jumlah</h3>
                                                    <p className="text-sm text-gray-500">
                                                        Min: {service.minOrder.toLocaleString()} • Max: {service.maxOrder.toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className={`text-3xl font-bold ${config.solidColor}`}>
                                                {quantityNum.toLocaleString()}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="h-12 w-12 rounded-xl border-gray-200 hover:bg-gray-50"
                                                onClick={() => adjustQuantity(-1)}
                                                disabled={quantityNum <= (service?.minOrder || 0)}
                                            >
                                                <Minus className="h-5 w-5" />
                                            </Button>
                                            <Input
                                                type="number"
                                                min={service.minOrder}
                                                max={service.maxOrder}
                                                value={formData.quantity}
                                                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                                className="flex-1 h-12 text-center text-xl font-bold bg-gray-50 border-gray-200 focus:border-violet-400 rounded-xl"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="h-12 w-12 rounded-xl border-gray-200 hover:bg-gray-50"
                                                onClick={() => adjustQuantity(1)}
                                                disabled={quantityNum >= (service?.maxOrder || 0)}
                                            >
                                                <Plus className="h-5 w-5" />
                                            </Button>
                                        </div>

                                        {/* Quick Select Buttons */}
                                        <div className="flex gap-2 mt-4 flex-wrap">
                                            {[100, 500, 1000, 5000, 10000].filter(q => q >= service.minOrder && q <= service.maxOrder).slice(0, 5).map((qty) => (
                                                <Button
                                                    key={qty}
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className={`rounded-lg ${quantityNum === qty ? 'bg-violet-100 border-violet-300 text-violet-700' : 'border-gray-200'}`}
                                                    onClick={() => setFormData({ ...formData, quantity: qty.toString() })}
                                                >
                                                    {qty >= 1000 ? `${qty / 1000}K` : qty}
                                                </Button>
                                            ))}
                                        </div>
                                    </motion.div>

                                    {/* Contact Card */}
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.6 }}
                                        className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100"
                                    >
                                        <div className="flex items-center gap-3 mb-5">
                                            <div className="p-2.5 rounded-xl bg-emerald-500 shadow-lg">
                                                <Users className="h-5 w-5 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-gray-800 text-lg">Informasi Pemesan</h3>
                                                <p className="text-sm text-gray-500">Data untuk konfirmasi pesanan</p>
                                            </div>
                                        </div>

                                        <div className="grid sm:grid-cols-2 gap-5">
                                            <div className="space-y-2">
                                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                                    <User className="h-4 w-4 text-gray-400" />
                                                    Nama
                                                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-500">Opsional</span>
                                                </label>
                                                <Input
                                                    placeholder="Nama Anda"
                                                    value={formData.buyerName}
                                                    onChange={(e) => setFormData({ ...formData, buyerName: e.target.value })}
                                                    className="h-12 bg-gray-50 border-gray-200 focus:border-violet-400 rounded-xl"
                                                />
                                                <p className="text-xs text-gray-400">Nama akan ditampilkan di invoice</p>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                                    <Phone className="h-4 w-4 text-gray-400" />
                                                    WhatsApp
                                                    <span className="text-red-500">*</span>
                                                </label>
                                                <Input
                                                    type="tel"
                                                    placeholder="08xxxxxxxxxx"
                                                    value={formData.whatsapp}
                                                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                                                    className="h-12 bg-gray-50 border-gray-200 focus:border-violet-400 rounded-xl"
                                                    required
                                                />
                                                <p className="text-xs text-gray-400">Untuk notifikasi status pesanan</p>
                                            </div>
                                        </div>
                                    </motion.div>

                                    {/* Description Card - Deskripsi Layanan */}
                                    {descriptionPoints.length > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.65 }}
                                            className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100"
                                        >
                                            <div className="flex items-center gap-3 mb-4">
                                                <div className="p-2.5 rounded-xl bg-blue-500 shadow-lg">
                                                    <FileText className="h-5 w-5 text-white" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-800 text-lg">Deskripsi Layanan</h3>
                                                    <p className="text-sm text-gray-500">Informasi detail tentang layanan ini</p>
                                                </div>
                                            </div>
                                            <ul className="space-y-2">
                                                {descriptionPoints.map((point, i) => (
                                                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                                                        <CheckCircle2 className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                                                        <span>{point.trim()}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </motion.div>
                                    )}

                                    {/* Order Notes Card - Catatan Pemesanan */}
                                    {orderNotes.length > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.7 }}
                                            className="p-6 rounded-2xl bg-amber-50 border border-amber-200"
                                        >
                                            <div className="flex items-center gap-3 mb-4">
                                                <div className="p-2.5 rounded-xl bg-amber-500 shadow-lg">
                                                    <Info className="h-5 w-5 text-white" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-amber-800 text-lg">Catatan Pemesanan</h3>
                                                    <p className="text-sm text-amber-600">Perhatikan sebelum melakukan order</p>
                                                </div>
                                            </div>
                                            <ul className="space-y-2">
                                                {orderNotes.map((note, i) => (
                                                    <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                                                        <Star className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                                                        <span>{note}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </motion.div>
                                    )}

                                    {/* Checklist */}
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.75 }}
                                        className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100"
                                    >
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2.5 rounded-xl bg-indigo-500 shadow-lg">
                                                <CheckCircle2 className="h-5 w-5 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-gray-800 text-lg">Verifikasi</h3>
                                                <p className="text-sm text-gray-500">Pastikan semua data sudah benar</p>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            {[
                                                { id: "linkCorrect", label: "Link/Username yang saya masukkan sudah benar", checked: checklist.linkCorrect },
                                                { id: "accountPublic", label: "Akun target tidak di-private dan dapat diakses", checked: checklist.accountPublic },
                                                { id: "termsAccepted", label: "Saya menyetujui syarat & ketentuan layanan", checked: checklist.termsAccepted },
                                            ].map((item) => (
                                                <label
                                                    key={item.id}
                                                    className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all ${item.checked
                                                            ? "bg-emerald-50 border-2 border-emerald-200"
                                                            : "bg-gray-50 border-2 border-transparent hover:border-gray-200"
                                                        }`}
                                                >
                                                    <Checkbox
                                                        checked={item.checked}
                                                        onCheckedChange={(checked) =>
                                                            setChecklist({ ...checklist, [item.id]: !!checked })
                                                        }
                                                        className="border-gray-300 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                                                    />
                                                    <span className={`text-sm ${item.checked ? "text-emerald-700 font-medium" : "text-gray-600"}`}>
                                                        {item.label}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </motion.div>

                                    {/* Submit Button */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.8 }}
                                    >
                                        <Button
                                            type="submit"
                                            disabled={submitting || !allChecked}
                                            className={`relative w-full h-16 text-lg font-bold rounded-2xl overflow-hidden transition-all shadow-xl ${allChecked
                                                    ? `bg-gradient-to-r ${config.gradient} hover:opacity-90`
                                                    : "bg-gray-200 cursor-not-allowed text-gray-400"
                                                }`}
                                        >
                                            {allChecked && (
                                                <motion.div
                                                    className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0"
                                                    animate={{ x: ["-100%", "100%"] }}
                                                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                                />
                                            )}
                                            <span className="relative flex items-center justify-center gap-2">
                                                {submitting ? (
                                                    <>
                                                        <Loader2 className="h-5 w-5 animate-spin" />
                                                        Memproses...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Crown className="h-5 w-5" />
                                                        Lanjut ke Pembayaran
                                                        <ChevronRight className="h-5 w-5" />
                                                    </>
                                                )}
                                            </span>
                                        </Button>
                                    </motion.div>
                                </form>
                            </div>

                            {/* Sidebar - 2 cols */}
                            <div className="lg:col-span-2 space-y-5">
                                {/* Price Card */}
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="sticky top-24"
                                >
                                    <div className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100">
                                        <div className="flex items-center gap-3 mb-5">
                                            <div className={`p-2.5 rounded-xl ${config.solidBg} shadow-lg`}>
                                                <Flame className="h-5 w-5 text-white" />
                                            </div>
                                            <h3 className="font-semibold text-gray-800 text-lg">Ringkasan Pesanan</h3>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Layanan</span>
                                                <span className="font-medium text-gray-800 text-right max-w-[140px] truncate">{service.name}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Kategori</span>
                                                <span className="text-gray-700">{service.category}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Harga /1000</span>
                                                <span className="text-gray-700">{formatCurrency(parseFloat(service.rateJual))}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Jumlah</span>
                                                <span className="font-bold text-gray-800">{quantityNum.toLocaleString()}</span>
                                            </div>

                                            <div className="h-px bg-gray-200" />

                                            <div className="flex justify-between items-center">
                                                <span className="font-bold text-gray-800 text-lg">Total</span>
                                                <motion.span
                                                    key={totalPrice}
                                                    initial={{ scale: 1.2 }}
                                                    animate={{ scale: 1 }}
                                                    className={`text-2xl font-bold ${config.solidColor}`}
                                                >
                                                    {formatCurrency(totalPrice)}
                                                </motion.span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Trust Badges */}
                                    <div className="mt-5 grid grid-cols-2 gap-3">
                                        {[
                                            { icon: Zap, label: "Proses Otomatis", desc: "Instant setelah bayar", bg: "bg-amber-50", color: "text-amber-600", border: "border-amber-100" },
                                            { icon: Shield, label: "100% Aman", desc: "Tanpa password", bg: "bg-blue-50", color: "text-blue-600", border: "border-blue-100" },
                                            { icon: RefreshCw, label: "Garansi Refill", desc: service.refill ? "Tersedia" : "Tidak", bg: "bg-emerald-50", color: "text-emerald-600", border: "border-emerald-100" },
                                            { icon: Gift, label: "Support 24/7", desc: "Via WhatsApp", bg: "bg-purple-50", color: "text-purple-600", border: "border-purple-100" },
                                        ].map((item, i) => (
                                            <div key={i} className={`p-4 rounded-xl border ${item.bg} ${item.border}`}>
                                                <div className={`flex items-center gap-2 mb-1 ${item.color}`}>
                                                    <item.icon className="h-4 w-4" />
                                                    <span className="font-semibold text-xs">{item.label}</span>
                                                </div>
                                                <p className={`text-xs ${item.color} opacity-70`}>{item.desc}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Promo Banner */}
                                    <div className="mt-5 p-4 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-500 text-white">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-white/20">
                                                <Gift className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="font-semibold">Diskon 10% untuk order pertama!</p>
                                                <p className="text-xs text-white/80">Gunakan kode: NEWUSER</p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </main>

            {/* Footer */}
            <footer className="border-t border-gray-100 py-6 mt-12 bg-white/80 backdrop-blur-xl">
                <div className="container text-center text-sm text-gray-500">
                    <p>&copy; {new Date().getFullYear()} NextGen SMM Panel. All rights reserved.</p>
                </div>
            </footer>

            <style jsx>{`
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee {
                    animation: marquee 20s linear infinite;
                }
            `}</style>
        </div>
    );
}
