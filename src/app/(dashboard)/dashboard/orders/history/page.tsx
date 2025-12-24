"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Clock,
  Loader2,
  RefreshCw,
  Search,
  Eye,
  Copy,
  CheckCircle2,
  XCircle,
  AlertCircle,
  CreditCard,
  Package,
  TrendingUp,
  ArrowRight,
  ChevronRight as ChevronRightIcon,
  ExternalLink,
  Download,
  Filter,
  MoreVertical,
  History,
  Zap,
  DollarSign,
  Users,
  Timer,
  ChevronLeft,
  ChevronRight,
  FileText,
  Ban,
  RotateCcw,
  Send,
  Calendar,
} from "lucide-react";
import { formatCurrency, getPlatformIcon } from "@/lib/helpers";
import { toast } from "sonner";

// Types
interface Order {
  id: string;
  userId: string;
  serviceId: number;
  providerOrderId: string | null;
  buyerName: string | null;
  target: string;
  quantity: number;
  priceModal: string;
  priceSell: string;
  profit: string;
  startCount: number | null;
  remains: number | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  isManual: boolean;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
  };
  service: {
    id: number;
    name: string;
    platform: string;
    category: string;
  };
}

type OrderStatus = "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "PARTIAL" | "CANCELLED" | "REFUNDED" | "ERROR";
type PaymentStatus = "UNPAID" | "PAID" | "EXPIRED" | "REFUNDED";

const statusConfig: Record<OrderStatus, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
  PENDING: { 
    label: "Pending", 
    color: "text-amber-700", 
    bgColor: "bg-amber-50 border-amber-200",
    icon: <Clock className="h-4 w-4" />
  },
  PROCESSING: { 
    label: "Processing", 
    color: "text-blue-700", 
    bgColor: "bg-blue-50 border-blue-200",
    icon: <Loader2 className="h-4 w-4 animate-spin" />
  },
  IN_PROGRESS: { 
    label: "In Progress", 
    color: "text-indigo-700", 
    bgColor: "bg-indigo-50 border-indigo-200",
    icon: <Zap className="h-4 w-4" />
  },
  COMPLETED: { 
    label: "Completed", 
    color: "text-emerald-700", 
    bgColor: "bg-emerald-50 border-emerald-200",
    icon: <CheckCircle2 className="h-4 w-4" />
  },
  PARTIAL: { 
    label: "Partial", 
    color: "text-orange-700", 
    bgColor: "bg-orange-50 border-orange-200",
    icon: <AlertCircle className="h-4 w-4" />
  },
  CANCELLED: { 
    label: "Cancelled", 
    color: "text-gray-700", 
    bgColor: "bg-gray-50 border-gray-200",
    icon: <Ban className="h-4 w-4" />
  },
  REFUNDED: { 
    label: "Refunded", 
    color: "text-purple-700", 
    bgColor: "bg-purple-50 border-purple-200",
    icon: <RotateCcw className="h-4 w-4" />
  },
  ERROR: { 
    label: "Error", 
    color: "text-red-700", 
    bgColor: "bg-red-50 border-red-200",
    icon: <XCircle className="h-4 w-4" />
  },
};

const paymentStatusConfig: Record<PaymentStatus, { label: string; color: string; bgColor: string }> = {
  UNPAID: { label: "Belum Bayar", color: "text-red-700", bgColor: "bg-red-50 border-red-200" },
  PAID: { label: "Lunas", color: "text-emerald-700", bgColor: "bg-emerald-50 border-emerald-200" },
  EXPIRED: { label: "Expired", color: "text-gray-700", bgColor: "bg-gray-50 border-gray-200" },
  REFUNDED: { label: "Refunded", color: "text-purple-700", bgColor: "bg-purple-50 border-purple-200" },
};

// Get display status based on order status and payment status
function getDisplayStatus(order: Order): { label: string; color: string; bgColor: string; icon: React.ReactNode } {
  // If payment is not paid and status is pending, show "Menunggu Pembayaran"
  if (order.status === "PENDING" && order.paymentStatus !== "PAID") {
    return {
      label: "Menunggu Pembayaran",
      color: "text-yellow-700",
      bgColor: "bg-yellow-50 border-yellow-200",
      icon: <Clock className="h-4 w-4" />,
    };
  }
  return statusConfig[order.status];
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTimeAgo(date: string) {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Baru saja";
  if (diffMins < 60) return `${diffMins} menit lalu`;
  if (diffHours < 24) return `${diffHours} jam lalu`;
  if (diffDays < 7) return `${diffDays} hari lalu`;
  return formatDate(date);
}

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState("all");
  const itemsPerPage = 20;

  // Filter orders by date
  const dateFilteredOrders = useMemo(() => {
    if (dateRange === "all") return orders;
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let start: Date | null = null;
    let end: Date = now;
    
    switch (dateRange) {
      case "today":
        start = today;
        break;
      case "7days":
        start = new Date(today);
        start.setDate(start.getDate() - 7);
        break;
      case "14days":
        start = new Date(today);
        start.setDate(start.getDate() - 14);
        break;
      case "30days":
        start = new Date(today);
        start.setDate(start.getDate() - 30);
        break;
      case "custom":
        if (customStartDate) {
          start = new Date(customStartDate + "T00:00:00");
        }
        if (customEndDate) {
          end = new Date(customEndDate + "T23:59:59");
        }
        break;
    }
    
    if (!start && dateRange !== "custom") return orders;
    if (dateRange === "custom" && !customStartDate && !customEndDate) return orders;
    
    return orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      if (start && orderDate < start) return false;
      if (end && orderDate > end) return false;
      return true;
    });
  }, [orders, dateRange, customStartDate, customEndDate]);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    setLoading(true);
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      } else {
        toast.error("Gagal memuat data pesanan");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  // Stats - based on date filtered orders
  const stats = useMemo(() => {
    const unpaid = dateFilteredOrders.filter(o => o.paymentStatus === "UNPAID").length;
    const pending = dateFilteredOrders.filter(o => o.paymentStatus === "PAID" && o.status === "PENDING").length;
    const processing = dateFilteredOrders.filter(o => ["PROCESSING", "IN_PROGRESS"].includes(o.status)).length;
    const completed = dateFilteredOrders.filter(o => o.status === "COMPLETED").length;
    const cancelled = dateFilteredOrders.filter(o => ["CANCELLED", "ERROR"].includes(o.status)).length;
    const totalRevenue = dateFilteredOrders.filter(o => o.paymentStatus === "PAID").reduce((sum, o) => sum + parseFloat(o.priceSell), 0);
    const totalProfit = dateFilteredOrders.filter(o => o.status === "COMPLETED").reduce((sum, o) => sum + parseFloat(o.profit), 0);
    
    return { unpaid, pending, processing, completed, cancelled, totalRevenue, totalProfit, total: dateFilteredOrders.length };
  }, [dateFilteredOrders]);

  // Platforms
  const platforms = useMemo(() => [...new Set(orders.map(o => o.service.platform))], [orders]);

  // Filter orders
  const filteredOrders = useMemo(() => {
    let result = [...dateFilteredOrders];

    // Tab filter
    if (activeTab === "unpaid") {
      result = result.filter(o => o.paymentStatus === "UNPAID");
    } else if (activeTab === "pending") {
      result = result.filter(o => o.paymentStatus === "PAID" && o.status === "PENDING");
    } else if (activeTab === "processing") {
      result = result.filter(o => ["PROCESSING", "IN_PROGRESS"].includes(o.status));
    } else if (activeTab === "completed") {
      result = result.filter(o => o.status === "COMPLETED");
    } else if (activeTab === "cancelled") {
      result = result.filter(o => ["CANCELLED", "ERROR", "REFUNDED"].includes(o.status));
    }

    // Search
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(o => 
        o.id.toLowerCase().includes(searchLower) ||
        o.target.toLowerCase().includes(searchLower) ||
        o.user.name?.toLowerCase().includes(searchLower) ||
        o.user.phone?.toLowerCase().includes(searchLower) ||
        o.service.name.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      result = result.filter(o => o.status === statusFilter);
    }

    // Payment filter
    if (paymentFilter !== "all") {
      result = result.filter(o => o.paymentStatus === paymentFilter);
    }

    // Platform filter
    if (platformFilter !== "all") {
      result = result.filter(o => o.service.platform === platformFilter);
    }

    return result;
  }, [dateFilteredOrders, activeTab, search, statusFilter, paymentFilter, platformFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    toast.success("Disalin ke clipboard");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <History className="h-6 w-6" />
            Riwayat Pemesanan
          </h1>
          <p className="text-muted-foreground">
            Kelola dan pantau semua pesanan
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={fetchOrders}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Date Range Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Periode:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { value: "all", label: "Semua" },
                { value: "today", label: "Hari ini" },
                { value: "7days", label: "7 Hari" },
                { value: "14days", label: "14 Hari" },
                { value: "30days", label: "30 Hari" },
                { value: "custom", label: "Custom" },
              ].map((option) => (
                <Button
                  key={option.value}
                  variant={dateRange === option.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => { setDateRange(option.value); setCurrentPage(1); }}
                  className="h-8"
                >
                  {option.label}
                </Button>
              ))}
            </div>
            {dateRange === "custom" && (
              <div className="flex items-center gap-2 ml-auto">
                <Input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => { setCustomStartDate(e.target.value); setCurrentPage(1); }}
                  className="h-8 w-[140px]"
                />
                <span className="text-muted-foreground">-</span>
                <Input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => { setCustomEndDate(e.target.value); setCurrentPage(1); }}
                  className="h-8 w-[140px]"
                />
              </div>
            )}
            {dateRange !== "all" && (
              <Badge variant="secondary" className="ml-auto">
                {dateFilteredOrders.length} pesanan
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Order Flow Visualization */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 border-b">
          <CardTitle className="text-lg flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
              <Send className="h-4 w-4 text-white" />
            </div>
            Alur Pemesanan
          </CardTitle>
          <CardDescription>Status pesanan dari pembayaran hingga selesai</CardDescription>
        </CardHeader>
        <CardContent className="p-4 md:p-6">
          {/* Desktop Flow - Horizontal */}
          <div className="hidden md:block overflow-x-auto">
            <div className="flex items-center justify-between min-w-[600px] gap-2">
              {/* Step 1: Unpaid */}
              <div className="flex-1 group">
                <div className={`bg-white dark:bg-slate-800 rounded-xl p-3 lg:p-4 shadow-md border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${stats.unpaid > 0 ? 'border-red-300 hover:border-red-400' : 'border-gray-200'}`}>
                  <div className="flex flex-col items-center text-center">
                    <div className={`h-10 w-10 lg:h-12 lg:w-12 rounded-xl flex items-center justify-center shadow-md mb-2 group-hover:scale-110 transition-transform ${stats.unpaid > 0 ? 'bg-gradient-to-br from-red-500 to-rose-600' : 'bg-gray-200'}`}>
                      <CreditCard className={`h-5 w-5 lg:h-6 lg:w-6 ${stats.unpaid > 0 ? 'text-white' : 'text-gray-500'}`} />
                    </div>
                    <span className={`text-xl lg:text-2xl font-bold ${stats.unpaid > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                      {stats.unpaid}
                    </span>
                    <span className="text-[10px] lg:text-xs font-medium text-muted-foreground whitespace-nowrap">Belum Bayar</span>
                  </div>
                </div>
              </div>

              {/* Arrow 1 */}
              <div className="flex-shrink-0 px-1">
                <div className="h-6 w-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <ChevronRightIcon className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                </div>
              </div>

              {/* Step 2: Pending */}
              <div className="flex-1 group">
                <div className={`bg-white dark:bg-slate-800 rounded-xl p-3 lg:p-4 shadow-md border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${stats.pending > 0 ? 'border-amber-300 hover:border-amber-400' : 'border-gray-200'}`}>
                  <div className="flex flex-col items-center text-center">
                    <div className={`h-10 w-10 lg:h-12 lg:w-12 rounded-xl flex items-center justify-center shadow-md mb-2 group-hover:scale-110 transition-transform ${stats.pending > 0 ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-gray-200'}`}>
                      <Clock className={`h-5 w-5 lg:h-6 lg:w-6 ${stats.pending > 0 ? 'text-white' : 'text-gray-500'}`} />
                    </div>
                    <span className={`text-xl lg:text-2xl font-bold ${stats.pending > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                      {stats.pending}
                    </span>
                    <span className="text-[10px] lg:text-xs font-medium text-muted-foreground">Pending</span>
                  </div>
                </div>
              </div>

              {/* Arrow 2 */}
              <div className="flex-shrink-0 px-1">
                <div className="h-6 w-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <ChevronRightIcon className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                </div>
              </div>

              {/* Step 3: Processing */}
              <div className="flex-1 group">
                <div className={`bg-white dark:bg-slate-800 rounded-xl p-3 lg:p-4 shadow-md border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${stats.processing > 0 ? 'border-blue-300 hover:border-blue-400' : 'border-gray-200'}`}>
                  <div className="flex flex-col items-center text-center">
                    <div className={`h-10 w-10 lg:h-12 lg:w-12 rounded-xl flex items-center justify-center shadow-md mb-2 group-hover:scale-110 transition-transform ${stats.processing > 0 ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 'bg-gray-200'}`}>
                      <Loader2 className={`h-5 w-5 lg:h-6 lg:w-6 ${stats.processing > 0 ? 'text-white animate-spin' : 'text-gray-500'}`} />
                    </div>
                    <span className={`text-xl lg:text-2xl font-bold ${stats.processing > 0 ? 'text-blue-600' : 'text-gray-400'}`}>
                      {stats.processing}
                    </span>
                    <span className="text-[10px] lg:text-xs font-medium text-muted-foreground">Processing</span>
                  </div>
                </div>
              </div>

              {/* Arrow 3 */}
              <div className="flex-shrink-0 px-1">
                <div className="h-6 w-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <ChevronRightIcon className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                </div>
              </div>

              {/* Step 4: Completed */}
              <div className="flex-1 group">
                <div className={`bg-white dark:bg-slate-800 rounded-xl p-3 lg:p-4 shadow-md border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${stats.completed > 0 ? 'border-emerald-300 hover:border-emerald-400' : 'border-gray-200'}`}>
                  <div className="flex flex-col items-center text-center">
                    <div className={`h-10 w-10 lg:h-12 lg:w-12 rounded-xl flex items-center justify-center shadow-md mb-2 group-hover:scale-110 transition-transform ${stats.completed > 0 ? 'bg-gradient-to-br from-emerald-500 to-green-600' : 'bg-gray-200'}`}>
                      <CheckCircle2 className={`h-5 w-5 lg:h-6 lg:w-6 ${stats.completed > 0 ? 'text-white' : 'text-gray-500'}`} />
                    </div>
                    <span className={`text-xl lg:text-2xl font-bold ${stats.completed > 0 ? 'text-emerald-600' : 'text-gray-400'}`}>
                      {stats.completed}
                    </span>
                    <span className="text-[10px] lg:text-xs font-medium text-muted-foreground">Selesai</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Flow */}
          <div className="md:hidden grid grid-cols-2 gap-3">
            <div className="bg-red-50 dark:bg-red-950 rounded-xl p-3 border border-red-200">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-lg font-bold text-red-600">{stats.unpaid}</p>
                  <p className="text-xs text-muted-foreground">Belum Bayar</p>
                </div>
              </div>
            </div>
            <div className="bg-amber-50 dark:bg-amber-950 rounded-xl p-3 border border-amber-200">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-600" />
                <div>
                  <p className="text-lg font-bold text-amber-600">{stats.pending}</p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
              </div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950 rounded-xl p-3 border border-blue-200">
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                <div>
                  <p className="text-lg font-bold text-blue-600">{stats.processing}</p>
                  <p className="text-xs text-muted-foreground">Processing</p>
                </div>
              </div>
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-950 rounded-xl p-3 border border-emerald-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-lg font-bold text-emerald-600">{stats.completed}</p>
                  <p className="text-xs text-muted-foreground">Selesai</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase">Total Pesanan</p>
                <p className="text-2xl font-bold mt-1">{stats.total}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md">
                <Package className="h-5 w-5 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-green-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className="text-xs font-medium text-muted-foreground uppercase cursor-help">
                      Total Revenue
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Dihitung dari pesanan yang sudah PAID</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <p className="text-xl font-bold mt-1">{formatCurrency(stats.totalRevenue)}</p>
                <p className="text-[10px] text-muted-foreground">dari {dateFilteredOrders.filter(o => o.paymentStatus === "PAID").length} paid</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center shadow-md">
                <DollarSign className="h-5 w-5 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className="text-xs font-medium text-muted-foreground uppercase cursor-help">
                      Total Profit
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Dihitung dari pesanan yang sudah COMPLETED</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <p className="text-xl font-bold mt-1 text-emerald-600">{formatCurrency(stats.totalProfit)}</p>
                <p className="text-[10px] text-muted-foreground">dari {stats.completed} selesai</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase">Dibatalkan</p>
                <p className="text-2xl font-bold mt-1 text-red-600">{stats.cancelled}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-md">
                <XCircle className="h-5 w-5 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table with Tabs */}
      <Card>
        <CardHeader className="pb-0">
          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setCurrentPage(1); }}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <TabsList className="w-full lg:w-auto grid grid-cols-3 lg:grid-cols-6 h-auto gap-1 bg-muted/50 p-1">
                <TabsTrigger value="all" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  Semua
                  <Badge variant="secondary" className="ml-1.5 text-[10px] h-5 px-1.5">{stats.total}</Badge>
                </TabsTrigger>
                <TabsTrigger value="unpaid" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <CreditCard className="h-3.5 w-3.5 mr-1 text-red-500" />
                  Unpaid
                  {stats.unpaid > 0 && <Badge className="ml-1.5 text-[10px] h-5 px-1.5 bg-red-500">{stats.unpaid}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="pending" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <Clock className="h-3.5 w-3.5 mr-1 text-amber-500" />
                  Pending
                  {stats.pending > 0 && <Badge className="ml-1.5 text-[10px] h-5 px-1.5 bg-amber-500">{stats.pending}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="processing" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <Loader2 className="h-3.5 w-3.5 mr-1 text-blue-500 animate-spin" />
                  Process
                  {stats.processing > 0 && <Badge className="ml-1.5 text-[10px] h-5 px-1.5 bg-blue-500">{stats.processing}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="completed" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-500" />
                  Done
                  {stats.completed > 0 && <Badge className="ml-1.5 text-[10px] h-5 px-1.5 bg-emerald-500">{stats.completed}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="cancelled" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <XCircle className="h-3.5 w-3.5 mr-1 text-gray-500" />
                  Batal
                  {stats.cancelled > 0 && <Badge variant="secondary" className="ml-1.5 text-[10px] h-5 px-1.5">{stats.cancelled}</Badge>}
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mt-4 pb-4">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Cari invoice, target, customer..." 
                  value={search} 
                  onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                  className="pl-8" 
                />
              </div>
              <Select value={platformFilter} onValueChange={(v) => { setPlatformFilter(v); setCurrentPage(1); }}>
                <SelectTrigger className="w-full sm:w-[140px]">
                  <SelectValue placeholder="Platform" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Platform</SelectItem>
                  {platforms.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1); }}>
                <SelectTrigger className="w-full sm:w-[140px]">
                  <SelectValue placeholder="Order Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  {Object.entries(statusConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>{config.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <TabsContent value={activeTab} className="mt-0">
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[140px]">Invoice</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead className="min-w-[200px]">Layanan</TableHead>
                      <TableHead>Target</TableHead>
                      <TableHead className="text-center">Qty</TableHead>
                      <TableHead className="text-right">Harga</TableHead>
                      <TableHead className="text-center">Payment</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead>Waktu</TableHead>
                      <TableHead className="text-center w-[80px]">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedOrders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-12">
                          <div className="flex flex-col items-center gap-2">
                            <Package className="h-12 w-12 text-muted-foreground/50" />
                            <p className="text-muted-foreground">Tidak ada pesanan ditemukan</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedOrders.map((order) => (
                        <TableRow 
                          key={order.id} 
                          className="hover:bg-muted/30 cursor-pointer"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                                {order.id.slice(0, 8)}...
                              </code>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-6 w-6"
                                      onClick={(e) => { e.stopPropagation(); copyToClipboard(order.id); }}
                                    >
                                      <Copy className="h-3 w-3" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Copy Invoice</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="text-sm font-medium">{order.buyerName || order.user.name || "User"}</p>
                              <p className="text-xs text-muted-foreground">{order.user.phone || order.user.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{getPlatformIcon(order.service.platform)}</span>
                              <div className="min-w-0">
                                <p className="text-sm font-medium truncate max-w-[180px]">{order.service.name}</p>
                                <p className="text-xs text-muted-foreground">{order.service.category}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm truncate max-w-[120px]">{order.target}</p>
                          </TableCell>
                          <TableCell className="text-center font-medium">{order.quantity.toLocaleString()}</TableCell>
                          <TableCell className="text-right">
                            <div>
                              <p className="font-medium">{formatCurrency(parseFloat(order.priceSell))}</p>
                              <p className="text-xs text-emerald-600">+{formatCurrency(parseFloat(order.profit))}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge 
                              variant="outline" 
                              className={`${paymentStatusConfig[order.paymentStatus].bgColor} ${paymentStatusConfig[order.paymentStatus].color} border`}
                            >
                              {paymentStatusConfig[order.paymentStatus].label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            {(() => {
                              const displayStatus = getDisplayStatus(order);
                              return (
                                <Badge 
                                  variant="outline" 
                                  className={`${displayStatus.bgColor} ${displayStatus.color} border gap-1`}
                                >
                                  {displayStatus.icon}
                                  {displayStatus.label}
                                </Badge>
                              );
                            })()}
                          </TableCell>
                          <TableCell>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger className="text-xs text-muted-foreground">
                                  {formatTimeAgo(order.createdAt)}
                                </TooltipTrigger>
                                <TooltipContent>{formatDate(order.createdAt)}</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </TableCell>
                          <TableCell className="text-center">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8"
                              onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 px-2">
                  <p className="text-sm text-muted-foreground">
                    Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredOrders.length)} dari {filteredOrders.length}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        return (
                          <Button
                            key={pageNum}
                            variant={currentPage === pageNum ? "default" : "outline"}
                            size="sm"
                            className="w-8 h-8 p-0"
                            onClick={() => setCurrentPage(pageNum)}
                          >
                            {pageNum}
                          </Button>
                        );
                      })}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardHeader>
      </Card>

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedOrder && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <DialogTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Detail Pesanan
                    </DialogTitle>
                    <DialogDescription className="flex items-center gap-2 mt-1">
                      <code className="bg-muted px-2 py-0.5 rounded font-mono text-xs">{selectedOrder.id}</code>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6"
                        onClick={() => copyToClipboard(selectedOrder.id)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </DialogDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge 
                      variant="outline" 
                      className={`${paymentStatusConfig[selectedOrder.paymentStatus].bgColor} ${paymentStatusConfig[selectedOrder.paymentStatus].color} border`}
                    >
                      {paymentStatusConfig[selectedOrder.paymentStatus].label}
                    </Badge>
                    {(() => {
                      const displayStatus = getDisplayStatus(selectedOrder);
                      return (
                        <Badge 
                          variant="outline" 
                          className={`${displayStatus.bgColor} ${displayStatus.color} border gap-1`}
                        >
                          {displayStatus.icon}
                          {displayStatus.label}
                        </Badge>
                      );
                    })()}
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Progress Timeline */}
                <div className="bg-muted/30 rounded-xl p-4">
                  <h4 className="text-sm font-semibold mb-4">Status Pemesanan</h4>
                  <div className="flex items-center justify-between">
                    {[
                      { key: "payment", label: "Pembayaran", icon: CreditCard, done: selectedOrder.paymentStatus === "PAID" },
                      { key: "pending", label: "Pending", icon: Clock, done: ["PENDING", "PROCESSING", "IN_PROGRESS", "COMPLETED"].includes(selectedOrder.status) && selectedOrder.paymentStatus === "PAID" },
                      { key: "processing", label: "Diproses", icon: Loader2, done: ["PROCESSING", "IN_PROGRESS", "COMPLETED"].includes(selectedOrder.status) },
                      { key: "completed", label: "Selesai", icon: CheckCircle2, done: selectedOrder.status === "COMPLETED" },
                    ].map((step, i, arr) => (
                      <div key={step.key} className="flex items-center flex-1">
                        <div className="flex flex-col items-center">
                          <div className={`h-10 w-10 rounded-full flex items-center justify-center ${step.done ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground'}`}>
                            <step.icon className={`h-5 w-5 ${step.key === "processing" && !step.done && selectedOrder.status === "PROCESSING" ? "animate-spin" : ""}`} />
                          </div>
                          <span className="text-xs mt-1 text-center">{step.label}</span>
                        </div>
                        {i < arr.length - 1 && (
                          <div className={`flex-1 h-1 mx-2 rounded ${step.done ? 'bg-emerald-500' : 'bg-muted'}`} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold mb-2">Informasi Layanan</h4>
                      <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{getPlatformIcon(selectedOrder.service.platform)}</span>
                          <div>
                            <p className="font-medium text-sm">{selectedOrder.service.name}</p>
                            <p className="text-xs text-muted-foreground">{selectedOrder.service.category}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold mb-2">Target</h4>
                      <div className="bg-muted/30 rounded-lg p-3">
                        <p className="text-sm break-all">{selectedOrder.target}</p>
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="h-auto p-0 mt-1"
                          onClick={() => window.open(selectedOrder.target, "_blank")}
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Buka Link
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold mb-2">Customer</h4>
                      <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                        <p className="font-medium text-sm">{selectedOrder.buyerName || selectedOrder.user.name || "User"}</p>
                        <p className="text-xs text-muted-foreground">{selectedOrder.user.email}</p>
                        <p className="text-xs text-muted-foreground">{selectedOrder.user.phone}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold mb-2">Detail Order</h4>
                      <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Quantity</span>
                          <span className="font-medium">{selectedOrder.quantity.toLocaleString()}</span>
                        </div>
                        {selectedOrder.startCount !== null && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Start Count</span>
                            <span className="font-medium">{selectedOrder.startCount.toLocaleString()}</span>
                          </div>
                        )}
                        {selectedOrder.remains !== null && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Remains</span>
                            <span className="font-medium">{selectedOrder.remains.toLocaleString()}</span>
                          </div>
                        )}
                        {selectedOrder.providerOrderId && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Provider ID</span>
                            <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{selectedOrder.providerOrderId}</code>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold mb-2">Harga</h4>
                      <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Modal</span>
                          <span>{formatCurrency(parseFloat(selectedOrder.priceModal))}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Harga Jual</span>
                          <span className="font-medium">{formatCurrency(parseFloat(selectedOrder.priceSell))}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Profit</span>
                          <span className="font-bold text-emerald-600">{formatCurrency(parseFloat(selectedOrder.profit))}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold mb-2">Waktu</h4>
                      <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Dibuat</span>
                          <span className="text-xs">{formatDate(selectedOrder.createdAt)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Update</span>
                          <span className="text-xs">{formatDate(selectedOrder.updatedAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {selectedOrder.notes && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Catatan</h4>
                    <div className="bg-muted/30 rounded-lg p-3">
                      <p className="text-sm">{selectedOrder.notes}</p>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t">
                  <Button variant="outline" className="flex-1">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Cek Status
                  </Button>
                  {selectedOrder.status === "PENDING" && (
                    <Button variant="default" className="flex-1">
                      <Send className="h-4 w-4 mr-2" />
                      Proses Sekarang
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
