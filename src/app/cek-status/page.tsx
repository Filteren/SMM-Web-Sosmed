"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Search,
  Package,
  Clock,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Copy,
  ExternalLink,
  Sparkles,
  ArrowLeft,
  RefreshCw,
  HelpCircle,
  Zap,
  Timer,
  TrendingUp,
  Shield,
  Info,
} from "lucide-react";
import { toast } from "sonner";

// Helper to format target URL based on platform
function getTargetUrl(target: string, platform: string): string {
  // If already a URL, return as is
  if (target.startsWith("http://") || target.startsWith("https://")) {
    return target;
  }

  // Remove @ symbol if present
  const cleanTarget = target.replace(/^@/, "").trim();

  // Platform-specific URL formatting
  const platformUrls: Record<string, string> = {
    INSTAGRAM: `https://www.instagram.com/${cleanTarget}`,
    TIKTOK: `https://www.tiktok.com/@${cleanTarget}`,
    FACEBOOK: `https://www.facebook.com/${cleanTarget}`,
    YOUTUBE: `https://www.youtube.com/@${cleanTarget}`,
    TWITTER: `https://twitter.com/${cleanTarget}`,
    TELEGRAM: `https://t.me/${cleanTarget}`,
  };

  return platformUrls[platform] || target;
}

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
  icon: React.ReactNode;
  description: string;
}> = {
  PENDING: {
    label: "Menunggu",
    color: "text-amber-600",
    bgColor: "bg-amber-100 dark:bg-amber-900/30",
    icon: <Clock className="h-5 w-5" />,
    description: "Pesanan sedang menunggu diproses"
  },
  PROCESSING: {
    label: "Diproses",
    color: "text-blue-600",
    bgColor: "bg-blue-100 dark:bg-blue-900/30",
    icon: <Loader2 className="h-5 w-5 animate-spin" />,
    description: "Pesanan sedang dalam proses pengerjaan"
  },
  IN_PROGRESS: {
    label: "Berjalan",
    color: "text-indigo-600",
    bgColor: "bg-indigo-100 dark:bg-indigo-900/30",
    icon: <TrendingUp className="h-5 w-5" />,
    description: "Pesanan sedang berjalan dan dalam pengerjaan"
  },
  COMPLETED: {
    label: "Selesai",
    color: "text-emerald-600",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    icon: <CheckCircle2 className="h-5 w-5" />,
    description: "Pesanan telah selesai dikerjakan"
  },
  PARTIAL: {
    label: "Sebagian",
    color: "text-orange-600",
    bgColor: "bg-orange-100 dark:bg-orange-900/30",
    icon: <AlertTriangle className="h-5 w-5" />,
    description: "Pesanan selesai sebagian"
  },
  CANCELLED: {
    label: "Dibatalkan",
    color: "text-gray-600",
    bgColor: "bg-gray-100 dark:bg-gray-800",
    icon: <XCircle className="h-5 w-5" />,
    description: "Pesanan dibatalkan"
  },
  ERROR: {
    label: "Error",
    color: "text-red-600",
    bgColor: "bg-red-100 dark:bg-red-900/30",
    icon: <XCircle className="h-5 w-5" />,
    description: "Terjadi kesalahan pada pesanan"
  },
  REFUNDED: {
    label: "Refund",
    color: "text-purple-600",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
    icon: <RefreshCw className="h-5 w-5" />,
    description: "Dana telah dikembalikan"
  },
};

const orderSteps = [
  { key: "WAITING_PAYMENT", label: "Pembayaran", icon: Clock },
  { key: "PENDING", label: "Menunggu", icon: Clock },
  { key: "PROCESSING", label: "Diproses", icon: Loader2 },
  { key: "COMPLETED", label: "Selesai", icon: CheckCircle2 },
];

function getStepIndex(status: string, paymentStatus: string): number {
  // If not paid, show waiting payment step
  if (paymentStatus !== "PAID") return 1;
  if (status === "COMPLETED") return 4;
  if (status === "IN_PROGRESS" || status === "PROCESSING") return 3;
  if (status === "PENDING") return 2;
  return 1;
}

// Get display status based on order status and payment status
function getDisplayStatus(order: OrderData): {
  label: string;
  color: string;
  bgColor: string;
  icon: React.ReactNode;
  description: string;
} {
  // If payment is not paid and status is pending, show "Menunggu Pembayaran"
  if (order.status === "PENDING" && order.paymentStatus !== "PAID") {
    return {
      label: "Menunggu Pembayaran",
      color: "text-yellow-600",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
      icon: <Clock className="h-5 w-5" />,
      description: "Menunggu konfirmasi pembayaran"
    };
  }
  return statusConfig[order.status] || statusConfig.PENDING;
}

export default function CekStatusPage() {
  const [invoiceId, setInvoiceId] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<OrderData | null>(null);
  const [notFound, setNotFound] = useState(false);

  async function searchOrder(e: React.FormEvent) {
    e.preventDefault();

    if (!invoiceId.trim()) {
      toast.error("Masukkan nomor invoice");
      return;
    }

    setLoading(true);
    setOrder(null);
    setNotFound(false);

    try {
      const res = await fetch(`/api/orders/check-status?invoice=${encodeURIComponent(invoiceId.trim())}`);
      const data = await res.json();

      if (res.ok && data.order) {
        setOrder(data.order);
      } else {
        setNotFound(true);
      }
    } catch {
      toast.error("Gagal mencari pesanan");
    } finally {
      setLoading(false);
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    toast.success("Berhasil disalin!");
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 text-white font-bold shadow-lg shadow-purple-500/25"
            >
              <Sparkles className="h-5 w-5" />
            </motion.div>
            <div className="flex flex-col">
              <span className="font-bold text-xl bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                NextGen
              </span>
              <span className="text-[10px] text-muted-foreground -mt-1 tracking-widest">
                SMM PANEL
              </span>
            </div>
          </Link>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Link>
          </Button>
        </div>
      </header>

      <main className="container py-8 md:py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 md:mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-100 to-indigo-100 dark:from-violet-900/30 dark:to-indigo-900/30 text-violet-700 dark:text-violet-300 text-sm font-medium mb-4">
            <Search className="h-4 w-4" />
            Lacak Pesanan Anda
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Cek Status Pemesanan
            </span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Masukkan nomor invoice untuk melacak status pesanan Anda secara real-time
          </p>
        </motion.div>

        {/* Search Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-2xl mx-auto mb-8"
        >
          <form onSubmit={searchOrder}>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl blur-xl opacity-20" />
              <Card className="relative border-2 border-violet-200 dark:border-violet-800 shadow-xl">
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Package className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        type="text"
                        placeholder="Masukkan nomor invoice (contoh: INV-XXXXXX)"
                        value={invoiceId}
                        onChange={(e) => setInvoiceId(e.target.value.toUpperCase())}
                        className="pl-12 h-12 md:h-14 text-base md:text-lg border-2 focus:border-violet-500"
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={loading}
                      className="h-12 md:h-14 px-8 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-purple-500/25"
                    >
                      {loading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <>
                          <Search className="h-5 w-5 mr-2" />
                          Cari
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </form>
        </motion.div>

        {/* Not Found State */}
        <AnimatePresence>
          {notFound && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl mx-auto"
            >
              <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center">
                    <XCircle className="h-8 w-8 text-red-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-red-700 dark:text-red-400 mb-2">
                    Pesanan Tidak Ditemukan
                  </h3>
                  <p className="text-red-600/80 dark:text-red-400/80 mb-4">
                    Tidak ada pesanan dengan invoice <strong>{invoiceId}</strong>
                  </p>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Pastikan nomor invoice yang Anda masukkan benar.</p>
                    <p>Contoh format: INV-XXXXXX</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Order Result */}
        <AnimatePresence>
          {order && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-4xl mx-auto space-y-6"
            >
              {/* Status Card */}
              <Card className="overflow-hidden border-2">
                {(() => {
                  const displayStatus = getDisplayStatus(order);
                  return (
                    <div className={`p-6 ${displayStatus.bgColor}`}>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl bg-white/80 dark:bg-gray-900/80 ${displayStatus.color}`}>
                            {displayStatus.icon}
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Status Pesanan</p>
                            <h2 className={`text-2xl font-bold ${displayStatus.color}`}>
                              {displayStatus.label}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                              {displayStatus.description}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(order.invoiceId)}
                            className="bg-white/80 dark:bg-gray-900/80"
                          >
                            <Copy className="h-4 w-4 mr-2" />
                            {order.invoiceId}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => searchOrder({ preventDefault: () => { } } as React.FormEvent)}
                            className="bg-white/80 dark:bg-gray-900/80"
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Progress Steps */}
                {!["ERROR", "CANCELLED", "REFUNDED"].includes(order.status) && (
                  <div className="p-6 border-t">
                    <div className="relative">
                      {/* Progress Line */}
                      <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700 rounded-full">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                          className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full"
                        />
                      </div>

                      {/* Steps */}
                      <div className="relative flex justify-between">
                        {orderSteps.map((step, index) => {
                          const isActive = currentStep > index;
                          const isCurrent = currentStep === index + 1;
                          const Icon = step.icon;

                          return (
                            <div key={step.key} className="flex flex-col items-center">
                              <motion.div
                                initial={{ scale: 0.8 }}
                                animate={{ scale: isCurrent ? 1.1 : 1 }}
                                className={`
                                  relative z-10 w-12 h-12 rounded-full flex items-center justify-center
                                  transition-all duration-300
                                  ${isActive || isCurrent
                                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25"
                                    : "bg-gray-200 dark:bg-gray-700 text-gray-400"
                                  }
                                `}
                              >
                                <Icon className={`h-5 w-5 ${isCurrent && step.key === "PROCESSING" ? "animate-spin" : ""}`} />
                                {isCurrent && (
                                  <motion.div
                                    animate={{ scale: [1, 1.5, 1] }}
                                    transition={{ repeat: Infinity, duration: 2 }}
                                    className="absolute inset-0 rounded-full bg-violet-600/30"
                                  />
                                )}
                              </motion.div>
                              <p className={`mt-2 text-xs md:text-sm font-medium ${isActive || isCurrent ? "text-violet-600" : "text-muted-foreground"}`}>
                                {step.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </Card>

              {/* Order Details */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Service Info */}
                <Card>
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                      <Package className="h-5 w-5 text-violet-600" />
                      Detail Layanan
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Layanan</p>
                        <p className="font-medium">{order.serviceName}</p>
                      </div>
                      <div className="flex gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Platform</p>
                          <Badge variant="secondary">{order.platform}</Badge>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Jumlah</p>
                          <p className="font-medium">{order.quantity.toLocaleString()}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Target</p>
                        <div className="flex items-center gap-2 mt-1">
                          <code className="font-medium text-sm break-all bg-muted px-2 py-1 rounded">
                            {order.target}
                          </code>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1 shrink-0"
                            onClick={() => window.open(getTargetUrl(order.target, order.platform), "_blank")}
                          >
                            <ExternalLink className="h-3 w-3" />
                            Buka
                          </Button>
                        </div>
                        <Alert className="mt-3 bg-blue-50 dark:bg-blue-950/30 border-blue-200">
                          <Info className="h-4 w-4 text-blue-600" />
                          <AlertDescription className="text-xs text-blue-700 dark:text-blue-400">
                            Klik tombol &quot;Buka&quot; untuk memverifikasi bahwa target yang Anda masukkan sudah benar
                          </AlertDescription>
                        </Alert>
                      </div>
                      {order.buyerName && (
                        <div>
                          <p className="text-sm text-muted-foreground">Nama Pemesan</p>
                          <p className="font-medium">{order.buyerName}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Order Info */}
                <Card>
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                      <Timer className="h-5 w-5 text-violet-600" />
                      Informasi Pesanan
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Pembayaran</p>
                        <p className="text-2xl font-bold text-violet-600">
                          {formatCurrency(order.price)}
                        </p>
                      </div>
                      <Separator />
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Tanggal Order</p>
                          <p className="font-medium text-sm">{formatDate(order.createdAt)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Update Terakhir</p>
                          <p className="font-medium text-sm">{formatDate(order.updatedAt)}</p>
                        </div>
                      </div>
                      {order.providerOrderId && (
                        <div>
                          <p className="text-sm text-muted-foreground">ID Tracking</p>
                          <p className="font-mono text-sm">{order.providerOrderId}</p>
                        </div>
                      )}
                      {(order.startCount !== null || order.remains !== null) && (
                        <div className="grid grid-cols-2 gap-4">
                          {order.startCount !== null && (
                            <div>
                              <p className="text-sm text-muted-foreground">Start Count</p>
                              <p className="font-medium">{order.startCount.toLocaleString()}</p>
                            </div>
                          )}
                          {order.remains !== null && (
                            <div>
                              <p className="text-sm text-muted-foreground">Sisa</p>
                              <p className="font-medium">{order.remains.toLocaleString()}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Notes */}
              {order.notes && (
                <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30">
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2 flex items-center gap-2 text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="h-5 w-5" />
                      Catatan
                    </h3>
                    <p className="text-amber-600 dark:text-amber-400/80">{order.notes}</p>
                  </CardContent>
                </Card>
              )}

              {/* Payment Status */}
              {order.paymentStatus !== "PAID" && (
                <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-red-700 dark:text-red-400">
                          Pembayaran Belum Dikonfirmasi
                        </h3>
                        <p className="text-sm text-red-600/80">
                          Pesanan akan diproses setelah pembayaran dikonfirmasi
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button
                          asChild
                          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg"
                        >
                          <Link href={`/invoice/${order.invoiceId}`}>
                            <ArrowRight className="h-4 w-4 mr-2" />
                            Bayar Sekarang
                          </Link>
                        </Button>
                        <Badge variant="destructive">{order.paymentStatus}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Help Section */}
        {!order && !notFound && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-4xl mx-auto mt-12"
          >
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="group hover:border-violet-300 dark:hover:border-violet-700 transition-colors">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Zap className="h-6 w-6 text-violet-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Proses Cepat</h3>
                  <p className="text-sm text-muted-foreground">
                    Pesanan diproses secara otomatis setelah pembayaran
                  </p>
                </CardContent>
              </Card>

              <Card className="group hover:border-violet-300 dark:hover:border-violet-700 transition-colors">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Shield className="h-6 w-6 text-emerald-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Aman & Terpercaya</h3>
                  <p className="text-sm text-muted-foreground">
                    Transaksi aman dengan jaminan garansi layanan
                  </p>
                </CardContent>
              </Card>

              <Card className="group hover:border-violet-300 dark:hover:border-violet-700 transition-colors sm:col-span-2 lg:col-span-1">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <HelpCircle className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Butuh Bantuan?</h3>
                  <p className="text-sm text-muted-foreground">
                    Hubungi CS kami via WhatsApp 24/7
                  </p>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t py-6 mt-12">
        <div className="container text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} NextGen SMM Panel. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
