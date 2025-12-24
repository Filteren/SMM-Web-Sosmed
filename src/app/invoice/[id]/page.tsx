"use client";

import { useState, useEffect, use, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Package,
    Clock,
    Loader2,
    Copy,
    Sparkles,
    ArrowLeft,
    CheckCircle,
    XCircle,
    AlertTriangle,
    RefreshCw,
    TrendingUp,
    ExternalLink,
    MessageCircle,
    Timer,
    Zap,
    Shield,
    Gift,
    ChevronRight,
    Calendar,
    Hash,
} from "lucide-react";
import { toast } from "sonner";

interface OrderData {
    id: string;
    invoiceId: string;
    status: string;
    paymentStatus: string;
    serviceName: string;
    platform: string;
    target: string;
    quantity: number;
    price: number;
    buyerName: string | null;
    providerOrderId: string | null;
    startCount: number | null;
    remains: number | null;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
}

const statusConfig: Record<string, {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    iconBg: string;
    icon: React.ReactNode;
    description: string;
}> = {
    WAITING_PAYMENT: {
        label: "Menunggu Pembayaran",
        color: "text-violet-600",
        bgColor: "bg-violet-50",
        borderColor: "border-violet-200",
        iconBg: "bg-violet-500",
        icon: <Clock className="h-6 w-6 text-white" />,
        description: "Silakan selesaikan pembayaran Anda"
    },
    PENDING: {
        label: "Menunggu",
        color: "text-amber-600",
        bgColor: "bg-amber-50",
        borderColor: "border-amber-200",
        iconBg: "bg-amber-500",
        icon: <Clock className="h-6 w-6 text-white" />,
        description: "Pesanan sedang menunggu diproses"
    },
    PROCESSING: {
        label: "Diproses",
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        iconBg: "bg-blue-500",
        icon: <Loader2 className="h-6 w-6 text-white animate-spin" />,
        description: "Pesanan sedang dalam proses pengerjaan"
    },
    IN_PROGRESS: {
        label: "Berjalan",
        color: "text-indigo-600",
        bgColor: "bg-indigo-50",
        borderColor: "border-indigo-200",
        iconBg: "bg-indigo-500",
        icon: <TrendingUp className="h-6 w-6 text-white" />,
        description: "Pesanan sedang berjalan"
    },
    COMPLETED: {
        label: "Selesai",
        color: "text-emerald-600",
        bgColor: "bg-emerald-50",
        borderColor: "border-emerald-200",
        iconBg: "bg-emerald-500",
        icon: <CheckCircle className="h-6 w-6 text-white" />,
        description: "Pesanan telah selesai dikerjakan"
    },
    PARTIAL: {
        label: "Sebagian",
        color: "text-orange-600",
        bgColor: "bg-orange-50",
        borderColor: "border-orange-200",
        iconBg: "bg-orange-500",
        icon: <AlertTriangle className="h-6 w-6 text-white" />,
        description: "Pesanan selesai sebagian"
    },
    CANCELLED: {
        label: "Dibatalkan",
        color: "text-gray-600",
        bgColor: "bg-gray-50",
        borderColor: "border-gray-200",
        iconBg: "bg-gray-500",
        icon: <XCircle className="h-6 w-6 text-white" />,
        description: "Pesanan dibatalkan"
    },
    ERROR: {
        label: "Error",
        color: "text-red-600",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        iconBg: "bg-red-500",
        icon: <XCircle className="h-6 w-6 text-white" />,
        description: "Terjadi kesalahan pada pesanan"
    },
    REFUNDED: {
        label: "Refund",
        color: "text-purple-600",
        bgColor: "bg-purple-50",
        borderColor: "border-purple-200",
        iconBg: "bg-purple-500",
        icon: <RefreshCw className="h-6 w-6 text-white" />,
        description: "Dana telah dikembalikan"
    },
};

const platformEmoji: Record<string, string> = {
    INSTAGRAM: "📸",
    TIKTOK: "🎵",
    FACEBOOK: "👤",
    YOUTUBE: "▶️",
    TWITTER: "🐦",
    TELEGRAM: "✈️",
    SPOTIFY: "🎧",
    SHOPEE: "🛒",
};

const orderSteps = [
    { key: "PAID", label: "Pembayaran", icon: CheckCircle },
    { key: "PENDING", label: "Menunggu", icon: Clock },
    { key: "PROCESSING", label: "Diproses", icon: Loader2 },
    { key: "COMPLETED", label: "Selesai", icon: CheckCircle },
];

function getStepIndex(status: string, paymentStatus: string): number {
    // Step 1 = Pembayaran, Step 2 = Menunggu, Step 3 = Diproses, Step 4 = Selesai
    if (paymentStatus !== "PAID") return 1; // Belum bayar = step pembayaran aktif
    if (status === "COMPLETED") return 4;
    if (status === "IN_PROGRESS" || status === "PROCESSING") return 3;
    if (status === "PENDING") return 2;
    return 1;
}

function getProgressPercentage(order: OrderData): number {
    // Show progress based on steps, not just for paid orders
    if (order.paymentStatus !== "PAID") return 0; // Step 1 active, 0% filled
    if (order.status === "COMPLETED") return 100;
    if (order.remains !== null && order.quantity > 0) {
        const completed = order.quantity - order.remains;
        return Math.round((completed / order.quantity) * 100);
    }
    if (order.status === "IN_PROGRESS" || order.status === "PROCESSING") return 66;
    if (order.status === "PENDING") return 33;
    return 0;
}

// Confetti Component
function Confetti() {
    const colors = ["#FF6B6B", "#4ECDC4", "#FFE66D", "#A855F7", "#3B82F6", "#10B981"];
    return (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            {Array.from({ length: 50 }).map((_, i) => (
                <motion.div
                    key={i}
                    initial={{
                        x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                        y: -20,
                        rotate: 0,
                        scale: Math.random() * 0.5 + 0.5,
                    }}
                    animate={{
                        y: (typeof window !== 'undefined' ? window.innerHeight : 800) + 20,
                        rotate: Math.random() * 720 - 360,
                    }}
                    transition={{
                        duration: Math.random() * 2 + 2,
                        delay: Math.random() * 0.5,
                        ease: "linear",
                    }}
                    className="absolute w-3 h-3 rounded-sm"
                    style={{ backgroundColor: colors[i % colors.length] }}
                />
            ))}
        </div>
    );
}

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const [order, setOrder] = useState<OrderData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showConfetti, setShowConfetti] = useState(false);
    const [lastStatus, setLastStatus] = useState<string | null>(null);
    const [countdown, setCountdown] = useState<number>(0);

    const fetchOrder = useCallback(async (showLoading = true) => {
        if (showLoading) setLoading(true);
        setError(null);

        try {
            const res = await fetch(`/api/orders/check-status?invoice=${encodeURIComponent(resolvedParams.id)}`);
            const data = await res.json();

            if (res.ok && data.order) {
                const newOrder = data.order;

                // Check if status changed
                if (lastStatus && lastStatus !== newOrder.status) {
                    toast.success(`Status berubah: ${statusConfig[newOrder.status]?.label || newOrder.status}`);
                }

                // Show confetti on payment success
                if (newOrder.paymentStatus === "PAID" && (!order || order.paymentStatus !== "PAID")) {
                    setShowConfetti(true);
                    setTimeout(() => setShowConfetti(false), 4000);
                }

                setOrder(newOrder);
                setLastStatus(newOrder.status);

                // Calculate countdown for unpaid orders (24 hours from creation)
                if (newOrder.paymentStatus !== "PAID") {
                    const createdAt = new Date(newOrder.createdAt).getTime();
                    const expireAt = createdAt + (24 * 60 * 60 * 1000);
                    const remaining = Math.max(0, expireAt - Date.now());
                    setCountdown(remaining);
                }
            } else {
                setError("Pesanan tidak ditemukan");
            }
        } catch {
            setError("Gagal memuat data pesanan");
        } finally {
            setLoading(false);
        }
    }, [resolvedParams.id, lastStatus, order]);

    useEffect(() => {
        fetchOrder();
    }, []);

    // Auto-refresh every 10 seconds
    useEffect(() => {
        if (!order) return;

        const interval = setInterval(() => {
            fetchOrder(false);
        }, 10000);

        return () => clearInterval(interval);
    }, [order, fetchOrder]);

    // Countdown timer
    useEffect(() => {
        if (countdown <= 0) return;

        const timer = setInterval(() => {
            setCountdown(prev => Math.max(0, prev - 1000));
        }, 1000);

        return () => clearInterval(timer);
    }, [countdown]);

    function formatCountdown(ms: number): string {
        const hours = Math.floor(ms / (1000 * 60 * 60));
        const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((ms % (1000 * 60)) / 1000);
        return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }

    function copyToClipboard(text: string, label: string = "Teks") {
        navigator.clipboard.writeText(text);
        toast.success(`${label} berhasil disalin!`);
    }

    function openWhatsAppSupport() {
        const phone = "6281234567890"; // Ganti dengan nomor WA support
        const text = `Halo, saya butuh bantuan untuk pesanan dengan Invoice: ${order?.invoiceId}`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank");
    }

    function formatDate(dateString: string) {
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    function formatCurrency(amount: number) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(Math.round(amount));
    }

    const currentStep = order ? getStepIndex(order.status, order.paymentStatus) : 0;
    // Show WAITING_PAYMENT status if not yet paid, otherwise show order status
    const displayStatus = order
        ? (order.paymentStatus !== "PAID"
            ? statusConfig.WAITING_PAYMENT
            : (statusConfig[order.status] || statusConfig.PENDING))
        : statusConfig.PENDING;
    const progressPercent = order ? getProgressPercentage(order) : 0;
    const platformIcon = order ? (platformEmoji[order.platform] || "📦") : "📦";

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50">
            {/* Confetti */}
            {showConfetti && <Confetti />}

            {/* Decorative Elements */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-100/50 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-100/50 rounded-full blur-3xl" />
            </div>

            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-gray-100 shadow-sm">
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
                {/* Loading State */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="p-4 rounded-full bg-violet-500">
                            <Loader2 className="h-8 w-8 text-white animate-spin" />
                        </div>
                        <p className="text-gray-500 mt-4">Memuat data pesanan...</p>
                    </div>
                )}

                {/* Error State */}
                {error && !loading && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="max-w-md mx-auto"
                    >
                        <div className="p-8 rounded-2xl bg-white shadow-xl border border-red-100 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                                <XCircle className="h-8 w-8 text-red-500" />
                            </div>
                            <h3 className="text-xl font-semibold text-red-600 mb-2">{error}</h3>
                            <p className="text-gray-500 mb-4">Pastikan nomor invoice yang Anda masukkan benar.</p>
                            <Button asChild>
                                <Link href="/cek-status">Cek Status Pesanan</Link>
                            </Button>
                        </div>
                    </motion.div>
                )}

                {/* Invoice Content */}
                {order && !loading && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-4xl mx-auto space-y-6"
                    >
                        {/* Status Card */}
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className={`p-6 rounded-2xl ${displayStatus.bgColor} border-2 ${displayStatus.borderColor} shadow-lg`}
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-xl ${displayStatus.iconBg} shadow-lg`}>
                                        {displayStatus.icon}
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Status Pesanan</p>
                                        <h2 className={`text-2xl font-bold ${displayStatus.color}`}>
                                            {displayStatus.label}
                                        </h2>
                                        <p className="text-sm text-gray-500 mt-0.5">{displayStatus.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => copyToClipboard(order.invoiceId, "Invoice ID")}
                                        className="bg-white/80 border-gray-200"
                                    >
                                        <Copy className="h-4 w-4 mr-2" />
                                        {order.invoiceId}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => fetchOrder(false)}
                                        className="bg-white/80 border-gray-200"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Countdown Timer for Unpaid */}
                            {order.paymentStatus !== "PAID" && countdown > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-4 p-4 rounded-xl bg-white/80 border border-amber-200"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-amber-500">
                                                <Timer className="h-4 w-4 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-amber-700">Batas Waktu Pembayaran</p>
                                                <p className="text-xs text-amber-600">Segera selesaikan pembayaran</p>
                                            </div>
                                        </div>
                                        <div className={`text-2xl font-mono font-bold ${countdown < 3600000 ? "text-red-600" : "text-amber-600"}`}>
                                            {formatCountdown(countdown)}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </motion.div>

                        {/* Progress Steps */}
                        {!["ERROR", "CANCELLED", "REFUNDED"].includes(order.status) && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold text-gray-800">Progress Pesanan</h3>
                                    <Badge variant="secondary" className="text-violet-600 bg-violet-100">
                                        {progressPercent}%
                                    </Badge>
                                </div>

                                {/* Progress Bar */}
                                <div className="h-2 bg-gray-100 rounded-full mb-6 overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progressPercent}%` }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                        className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full"
                                    />
                                </div>

                                {/* Steps */}
                                <div className="relative">
                                    <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                                            transition={{ duration: 0.5 }}
                                            className="h-full bg-violet-500"
                                        />
                                    </div>
                                    <div className="relative flex justify-between">
                                        {orderSteps.map((step, index) => {
                                            const isActive = currentStep > index;
                                            const isCurrent = currentStep === index + 1;
                                            const Icon = step.icon;

                                            return (
                                                <div key={step.key} className="flex flex-col items-center">
                                                    <motion.div
                                                        initial={{ scale: 0.8 }}
                                                        animate={{ scale: isCurrent ? 1.15 : 1 }}
                                                        className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-lg ${isActive || isCurrent
                                                            ? "bg-violet-500 text-white"
                                                            : "bg-gray-200 text-gray-400"
                                                            }`}
                                                    >
                                                        <Icon className={`h-5 w-5 ${isCurrent && step.key === "PROCESSING" ? "animate-spin" : ""}`} />
                                                        {isCurrent && (
                                                            <motion.div
                                                                animate={{ scale: [1, 1.5, 1] }}
                                                                transition={{ repeat: Infinity, duration: 2 }}
                                                                className="absolute inset-0 rounded-full bg-violet-400/40"
                                                            />
                                                        )}
                                                    </motion.div>
                                                    <p className={`mt-2 text-xs font-medium ${isActive || isCurrent ? "text-violet-600" : "text-gray-400"}`}>
                                                        {step.label}
                                                    </p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Order Details Grid */}
                        <div className="grid md:grid-cols-2 gap-5">
                            {/* Service Info */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100"
                            >
                                <div className="flex items-center gap-3 mb-5">
                                    <div className="p-2.5 rounded-xl bg-violet-500 shadow-lg">
                                        <Package className="h-5 w-5 text-white" />
                                    </div>
                                    <h3 className="font-semibold text-gray-800 text-lg">Detail Layanan</h3>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider">Layanan</p>
                                        <p className="font-medium text-gray-800">{order.serviceName}</p>
                                    </div>
                                    <div className="flex gap-4">
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase tracking-wider">Platform</p>
                                            <Badge variant="secondary" className="mt-1">
                                                {platformIcon} {order.platform}
                                            </Badge>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase tracking-wider">Jumlah</p>
                                            <p className="font-bold text-lg text-violet-600">{order.quantity.toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Target</p>
                                        <div className="flex items-center gap-2">
                                            <code className="flex-1 text-sm bg-gray-50 px-3 py-2 rounded-lg break-all border border-gray-100">
                                                {order.target}
                                            </code>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="shrink-0"
                                                onClick={() => window.open(order.target, "_blank")}
                                            >
                                                <ExternalLink className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    {order.buyerName && (
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase tracking-wider">Nama Pemesan</p>
                                            <p className="font-medium text-gray-800">{order.buyerName}</p>
                                        </div>
                                    )}
                                </div>
                            </motion.div>

                            {/* Order Info */}
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 }}
                                className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100"
                            >
                                <div className="flex items-center gap-3 mb-5">
                                    <div className="p-2.5 rounded-xl bg-emerald-500 shadow-lg">
                                        <Clock className="h-5 w-5 text-white" />
                                    </div>
                                    <h3 className="font-semibold text-gray-800 text-lg">Informasi Pesanan</h3>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider">Total Pembayaran</p>
                                        <p className="text-3xl font-bold text-emerald-600">{formatCurrency(order.price)}</p>
                                    </div>
                                    <div className="h-px bg-gray-100" />
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase tracking-wider flex items-center gap-1">
                                                <Calendar className="h-3 w-3" /> Tanggal Order
                                            </p>
                                            <p className="font-medium text-sm text-gray-700">{formatDate(order.createdAt)}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase tracking-wider flex items-center gap-1">
                                                <RefreshCw className="h-3 w-3" /> Update Terakhir
                                            </p>
                                            <p className="font-medium text-sm text-gray-700">{formatDate(order.updatedAt)}</p>
                                        </div>
                                    </div>
                                    {order.providerOrderId && (
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase tracking-wider flex items-center gap-1">
                                                <Hash className="h-3 w-3" /> ID Tracking
                                            </p>
                                            <p className="font-mono text-sm text-gray-700">{order.providerOrderId}</p>
                                        </div>
                                    )}
                                    {(order.startCount !== null || order.remains !== null) && (
                                        <div className="grid grid-cols-2 gap-4 p-3 rounded-lg bg-gray-50">
                                            {order.startCount !== null && (
                                                <div>
                                                    <p className="text-xs text-gray-400">Start Count</p>
                                                    <p className="font-bold text-gray-800">{order.startCount.toLocaleString()}</p>
                                                </div>
                                            )}
                                            {order.remains !== null && (
                                                <div>
                                                    <p className="text-xs text-gray-400">Sisa</p>
                                                    <p className="font-bold text-gray-800">{order.remains.toLocaleString()}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </div>

                        {/* Notes */}
                        {order.notes && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="p-5 rounded-2xl bg-amber-50 border border-amber-200"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-amber-500">
                                        <AlertTriangle className="h-4 w-4 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-amber-700">Catatan</h3>
                                        <p className="text-amber-600 text-sm">{order.notes}</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Payment Button for unpaid orders */}
                        {order.paymentStatus !== "PAID" && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="p-6 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-xl"
                            >
                                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                    <div>
                                        <h3 className="font-bold text-xl">Lanjutkan Pembayaran</h3>
                                        <p className="text-white/80 text-sm">
                                            Klik tombol untuk melanjutkan ke halaman pembayaran
                                        </p>
                                    </div>
                                    <Button
                                        size="lg"
                                        onClick={async () => {
                                            try {
                                                const res = await fetch("/api/payment", {
                                                    method: "POST",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({ orderId: order.id }),
                                                });
                                                const data = await res.json();
                                                if (res.ok && data.paymentUrl) {
                                                    window.location.href = data.paymentUrl;
                                                } else {
                                                    toast.error(data.error || "Gagal membuat pembayaran");
                                                }
                                            } catch {
                                                toast.error("Terjadi kesalahan");
                                            }
                                        }}
                                        className="bg-white text-violet-600 hover:bg-gray-100 font-bold shadow-lg"
                                    >
                                        Bayar Sekarang
                                        <ChevronRight className="h-5 w-5 ml-1" />
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* Trust Badges */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="grid grid-cols-2 md:grid-cols-4 gap-3"
                        >
                            {[
                                { icon: Zap, label: "Proses Otomatis", desc: "Instant setelah bayar", bg: "bg-amber-50", color: "text-amber-600" },
                                { icon: Shield, label: "100% Aman", desc: "Tanpa password", bg: "bg-blue-50", color: "text-blue-600" },
                                { icon: RefreshCw, label: "Garansi Refill", desc: "Jika ada drop", bg: "bg-emerald-50", color: "text-emerald-600" },
                                { icon: Gift, label: "Support 24/7", desc: "Via WhatsApp", bg: "bg-purple-50", color: "text-purple-600" },
                            ].map((item, i) => (
                                <div key={i} className={`p-4 rounded-xl ${item.bg} border border-gray-100`}>
                                    <div className={`flex items-center gap-2 mb-1 ${item.color}`}>
                                        <item.icon className="h-4 w-4" />
                                        <span className="font-semibold text-xs">{item.label}</span>
                                    </div>
                                    <p className={`text-xs ${item.color} opacity-70`}>{item.desc}</p>
                                </div>
                            ))}
                        </motion.div>
                    </motion.div>
                )}
            </main>

            {/* Floating WhatsApp Button */}
            {order && (
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1, type: "spring" }}
                    onClick={openWhatsAppSupport}
                    className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-green-500 text-white shadow-xl hover:bg-green-600 transition-all hover:scale-110"
                >
                    <MessageCircle className="h-6 w-6" />
                </motion.button>
            )}

            {/* Footer */}
            <footer className="border-t border-gray-100 py-6 mt-12 bg-white/80 backdrop-blur-xl">
                <div className="container text-center text-sm text-gray-500">
                    <p>&copy; {new Date().getFullYear()} NextGen SMM Panel. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
