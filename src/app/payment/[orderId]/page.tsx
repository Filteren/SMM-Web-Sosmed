"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    ArrowLeft,
    Sparkles,
    CheckCircle,
    Loader2,
    QrCode,
    Building2,
    Wallet,
    CreditCard,
    Smartphone,
    Copy,
    Timer,
    Shield,
    Lock,
    ExternalLink,
    MessageCircle,
    Package,
    Target,
    ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

interface OrderData {
    id: string;
    invoiceId: string;
    serviceName: string;
    platform: string;
    quantity: number;
    price: number;
    target: string;
}

// Payment method types
type PaymentCategory = "qris" | "va" | "ewallet";

interface PaymentMethod {
    id: string;
    name: string;
    icon: string;
    category: PaymentCategory;
    color: string;
}

const paymentMethods: PaymentMethod[] = [
    // QRIS
    { id: "qris", name: "QRIS", icon: "qris", category: "qris", color: "bg-purple-500" },

    // Virtual Account
    { id: "bca_va", name: "BCA", icon: "bca", category: "va", color: "bg-blue-600" },
    { id: "bni_va", name: "BNI", icon: "bni", category: "va", color: "bg-orange-500" },
    { id: "bri_va", name: "BRI", icon: "bri", category: "va", color: "bg-blue-500" },
    { id: "mandiri_va", name: "Mandiri", icon: "mandiri", category: "va", color: "bg-yellow-500" },

    // E-Wallet
    { id: "gopay", name: "GoPay", icon: "gopay", category: "ewallet", color: "bg-green-500" },
    { id: "ovo", name: "OVO", icon: "ovo", category: "ewallet", color: "bg-purple-600" },
    { id: "dana", name: "DANA", icon: "dana", category: "ewallet", color: "bg-blue-400" },
    { id: "shopeepay", name: "ShopeePay", icon: "shopeepay", category: "ewallet", color: "bg-orange-500" },
];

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

export default function PaymentPage({ params }: { params: Promise<{ orderId: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();
    const [order, setOrder] = useState<OrderData | null>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
    const [activeCategory, setActiveCategory] = useState<PaymentCategory>("qris");
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [countdown, setCountdown] = useState(15 * 60 * 1000); // 15 minutes in ms
    const [currentStep, setCurrentStep] = useState(1);

    useEffect(() => {
        fetchOrder();
    }, [resolvedParams.orderId]);

    // Countdown timer
    useEffect(() => {
        if (countdown <= 0 || paymentSuccess) return;

        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1000) {
                    toast.error("Waktu pembayaran habis!");
                    return 0;
                }
                return prev - 1000;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [countdown, paymentSuccess]);

    async function fetchOrder() {
        try {
            const res = await fetch(`/api/orders/check-status?invoice=${resolvedParams.orderId}`);
            const data = await res.json();
            if (res.ok && data.order) {
                setOrder({
                    id: data.order.id,
                    invoiceId: data.order.invoiceId,
                    serviceName: data.order.serviceName,
                    platform: data.order.platform,
                    quantity: data.order.quantity,
                    price: data.order.price,
                    target: data.order.target,
                });
            }
        } catch {
            toast.error("Gagal memuat data pesanan");
        } finally {
            setLoading(false);
        }
    }

    async function handlePayment() {
        if (!selectedMethod || !order) return;

        setProcessing(true);
        setCurrentStep(2);

        try {
            const res = await fetch("/api/payment/confirm", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    orderId: order.id,
                    paymentMethod: selectedMethod,
                }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                setPaymentSuccess(true);
                setShowConfetti(true);
                setCurrentStep(3);
                toast.success("Pembayaran berhasil!");

                setTimeout(() => {
                    router.push(`/invoice/${order.invoiceId}?status=success`);
                }, 3000);
            } else {
                toast.error(data.error || "Pembayaran gagal");
                setCurrentStep(1);
            }
        } catch {
            toast.error("Terjadi kesalahan");
            setCurrentStep(1);
        } finally {
            setProcessing(false);
        }
    }

    function formatCurrency(amount: number) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(Math.round(amount));
    }

    function formatCountdown(ms: number): string {
        const minutes = Math.floor(ms / (1000 * 60));
        const seconds = Math.floor((ms % (1000 * 60)) / 1000);
        return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }

    function copyToClipboard(text: string, label: string = "Teks") {
        navigator.clipboard.writeText(text);
        toast.success(`${label} berhasil disalin!`);
    }

    function openWhatsAppSupport() {
        const phone = "6281234567890";
        const text = `Halo, saya butuh bantuan untuk pembayaran Invoice: ${order?.invoiceId}`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank");
    }

    const filteredMethods = paymentMethods.filter(m => m.category === activeCategory);
    const platformIcon = order ? (platformEmoji[order.platform] || "📦") : "📦";

    const categoryConfig = {
        qris: { label: "QRIS", icon: QrCode, description: "Scan QR untuk bayar" },
        va: { label: "Virtual Account", icon: Building2, description: "Transfer via ATM/Mobile Banking" },
        ewallet: { label: "E-Wallet", icon: Wallet, description: "Bayar pakai dompet digital" },
    };

    const paymentSteps = [
        { step: 1, label: "Pilih Metode" },
        { step: 2, label: "Konfirmasi" },
        { step: 3, label: "Selesai" },
    ];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-indigo-50">
                <div className="p-4 rounded-full bg-violet-500">
                    <Loader2 className="h-8 w-8 text-white animate-spin" />
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-indigo-50">
                <div className="p-8 rounded-2xl bg-white shadow-xl text-center">
                    <p className="text-gray-500 mb-4">Pesanan tidak ditemukan</p>
                    <Button asChild>
                        <Link href="/">Kembali ke Beranda</Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50">
            {/* Confetti */}
            {showConfetti && <Confetti />}

            {/* Decorative Elements */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-100/50 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-100/50 rounded-full blur-3xl" />
            </div>

            {/* Header with Timer */}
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

                    <div className="flex items-center gap-4">
                        {/* Countdown Timer */}
                        {!paymentSuccess && countdown > 0 && (
                            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${countdown < 60000 ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
                                }`}>
                                <Timer className="h-4 w-4" />
                                <span className="font-mono font-bold text-sm">{formatCountdown(countdown)}</span>
                            </div>
                        )}

                        <Button variant="ghost" size="sm" asChild className="text-gray-600 hover:text-gray-900">
                            <Link href={`/invoice/${order.invoiceId}`} className="gap-2">
                                <ArrowLeft className="h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="relative container py-8 md:py-12 max-w-3xl">
                <AnimatePresence mode="wait">
                    {paymentSuccess ? (
                        // Success Animation
                        <motion.div
                            key="success"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="flex flex-col items-center justify-center py-20"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", damping: 10, stiffness: 100 }}
                                className="w-32 h-32 rounded-full bg-emerald-500 flex items-center justify-center mb-8 shadow-2xl shadow-green-500/30"
                            >
                                <CheckCircle className="h-16 w-16 text-white" />
                            </motion.div>
                            <motion.h1
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="text-3xl md:text-4xl font-bold text-emerald-600 mb-4"
                            >
                                Pembayaran Berhasil!
                            </motion.h1>
                            <motion.p
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                className="text-gray-500 text-lg mb-6"
                            >
                                Pesanan Anda sedang diproses...
                            </motion.p>
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.4 }}
                            >
                                <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
                            </motion.div>
                        </motion.div>
                    ) : (
                        // Payment Form
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-6"
                        >
                            {/* Payment Steps */}
                            <div className="p-4 rounded-2xl bg-white shadow-lg border border-gray-100">
                                <div className="flex items-center justify-between">
                                    {paymentSteps.map((step, index) => (
                                        <div key={step.step} className="flex items-center">
                                            <div className="flex flex-col items-center">
                                                <motion.div
                                                    animate={{ scale: currentStep === step.step ? 1.1 : 1 }}
                                                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${currentStep >= step.step
                                                        ? "bg-violet-500 text-white shadow-lg"
                                                        : "bg-gray-200 text-gray-400"
                                                        }`}
                                                >
                                                    {currentStep > step.step ? (
                                                        <CheckCircle className="h-5 w-5" />
                                                    ) : (
                                                        step.step
                                                    )}
                                                </motion.div>
                                                <span className={`text-xs mt-2 font-medium ${currentStep >= step.step ? "text-violet-600" : "text-gray-400"
                                                    }`}>
                                                    {step.label}
                                                </span>
                                            </div>
                                            {index < paymentSteps.length - 1 && (
                                                <div className={`flex-1 h-1 mx-2 rounded ${currentStep > step.step ? "bg-violet-500" : "bg-gray-200"
                                                    }`} style={{ minWidth: "60px" }} />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Order Summary */}
                            <div className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100">
                                <div className="flex items-center gap-3 mb-5">
                                    <div className="p-2.5 rounded-xl bg-violet-500 shadow-lg">
                                        <CreditCard className="h-5 w-5 text-white" />
                                    </div>
                                    <h3 className="font-semibold text-gray-800 text-lg">Ringkasan Pembayaran</h3>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-500">Invoice</span>
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono font-medium text-gray-800">{order.invoiceId}</span>
                                            <button
                                                onClick={() => copyToClipboard(order.invoiceId, "Invoice ID")}
                                                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                                            >
                                                <Copy className="h-4 w-4 text-gray-400" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-500 flex items-center gap-2">
                                            <Package className="h-4 w-4" /> Layanan
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="secondary">{platformIcon} {order.platform}</Badge>
                                            <span className="font-medium text-gray-800 text-right max-w-[180px] truncate">{order.serviceName}</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-500 flex items-center gap-2">
                                            <Target className="h-4 w-4" /> Target
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <code className="text-sm bg-gray-50 px-2 py-1 rounded max-w-[180px] truncate">{order.target}</code>
                                            <a href={order.target} target="_blank" rel="noopener noreferrer">
                                                <ExternalLink className="h-4 w-4 text-gray-400" />
                                            </a>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-500">Jumlah</span>
                                        <span className="font-bold text-violet-600">{order.quantity.toLocaleString()}</span>
                                    </div>
                                    <div className="h-px bg-gray-100" />
                                    <div className="flex justify-between items-center">
                                        <span className="font-semibold text-gray-800">Total Bayar</span>
                                        <span className="text-2xl font-bold text-emerald-600">{formatCurrency(order.price)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Methods */}
                            <div className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100">
                                <h3 className="font-semibold text-gray-800 text-lg mb-5">Pilih Metode Pembayaran</h3>

                                {/* Category Tabs */}
                                <div className="grid grid-cols-3 gap-2 mb-6">
                                    {(Object.keys(categoryConfig) as PaymentCategory[]).map((category) => {
                                        const config = categoryConfig[category];
                                        const Icon = config.icon;
                                        const isActive = activeCategory === category;

                                        return (
                                            <button
                                                key={category}
                                                onClick={() => {
                                                    setActiveCategory(category);
                                                    setSelectedMethod(null);
                                                }}
                                                className={`p-4 rounded-xl border-2 transition-all text-center ${isActive
                                                    ? "border-violet-500 bg-violet-50"
                                                    : "border-gray-200 hover:border-violet-300"
                                                    }`}
                                            >
                                                <Icon className={`h-6 w-6 mx-auto mb-2 ${isActive ? "text-violet-600" : "text-gray-400"}`} />
                                                <p className={`font-medium text-sm ${isActive ? "text-violet-600" : "text-gray-600"}`}>
                                                    {config.label}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Payment Methods Grid */}
                                <div className="space-y-3">
                                    <p className="text-sm text-gray-500">{categoryConfig[activeCategory].description}</p>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        {filteredMethods.map((method) => {
                                            const isSelected = selectedMethod === method.id;

                                            return (
                                                <motion.button
                                                    key={method.id}
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => setSelectedMethod(method.id)}
                                                    className={`relative p-4 rounded-xl border-2 transition-all ${isSelected
                                                        ? "border-violet-500 bg-violet-50 ring-2 ring-violet-500/20"
                                                        : "border-gray-200 hover:border-violet-300"
                                                        }`}
                                                >
                                                    {isSelected && (
                                                        <motion.div
                                                            initial={{ scale: 0 }}
                                                            animate={{ scale: 1 }}
                                                            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center"
                                                        >
                                                            <CheckCircle className="h-4 w-4 text-white" />
                                                        </motion.div>
                                                    )}
                                                    <div className={`w-10 h-10 mx-auto mb-2 rounded-xl ${method.color} flex items-center justify-center`}>
                                                        {method.category === "qris" ? (
                                                            <QrCode className="h-5 w-5 text-white" />
                                                        ) : method.category === "va" ? (
                                                            <Building2 className="h-5 w-5 text-white" />
                                                        ) : (
                                                            <Smartphone className="h-5 w-5 text-white" />
                                                        )}
                                                    </div>
                                                    <p className="font-medium text-sm text-center text-gray-700">{method.name}</p>
                                                </motion.button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Security Badges */}
                            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                                <div className="flex items-center justify-center gap-6 flex-wrap">
                                    <div className="flex items-center gap-2 text-emerald-700">
                                        <Shield className="h-5 w-5" />
                                        <span className="text-sm font-medium">Pembayaran Aman</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-emerald-700">
                                        <Lock className="h-5 w-5" />
                                        <span className="text-sm font-medium">SSL 256-bit</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-emerald-700">
                                        <CheckCircle className="h-5 w-5" />
                                        <span className="text-sm font-medium">PCI DSS Compliant</span>
                                    </div>
                                </div>
                            </div>

                            {/* Dev Mode Notice */}
                            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                                <p className="text-sm text-amber-700 text-center">
                                    🧪 <strong>Mode Development:</strong> Pembayaran ini adalah simulasi untuk testing.
                                </p>
                            </div>

                            {/* Pay Button with Shimmer */}
                            <motion.div
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                            >
                                <Button
                                    onClick={handlePayment}
                                    disabled={!selectedMethod || processing || countdown === 0}
                                    size="lg"
                                    className="relative w-full h-14 text-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-xl shadow-purple-500/25 overflow-hidden"
                                >
                                    {/* Shimmer Effect */}
                                    <motion.div
                                        animate={{ x: ["-100%", "100%"] }}
                                        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                    />
                                    {processing ? (
                                        <>
                                            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                                            Memproses Pembayaran...
                                        </>
                                    ) : (
                                        <>
                                            <CreditCard className="h-5 w-5 mr-2" />
                                            Bayar {formatCurrency(order.price)}
                                            <ChevronRight className="h-5 w-5 ml-2" />
                                        </>
                                    )}
                                </Button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            {/* Floating WhatsApp Button */}
            {!paymentSuccess && (
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: "spring" }}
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
