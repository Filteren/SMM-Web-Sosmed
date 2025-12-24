"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  CheckCircle,
  Play,
  RefreshCw,
  Eye,
  Loader2,
  Clock,
  XCircle,
  AlertTriangle,
  Search,
  Copy,
  MoreVertical,
  Zap,
  RotateCcw,
  Ban,
  ExternalLink,
  Timer,
  TrendingUp,
  Package,
  Activity,
  ChevronRight,
  ArrowUpDown,
  Download,
  Settings,
  Bell,
  CheckCircle2,
  PlayCircle,
  PauseCircle,
  AlertCircle,
  Hash,
  User,
  Calendar,
  Target,
} from "lucide-react";
import { formatCurrency, formatRelativeTime, getPlatformIcon } from "@/lib/helpers";
import { toast } from "sonner";

// Types
type OrderStatus = "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "ERROR" | "CANCELLED" | "PARTIAL";
type PaymentStatus = "UNPAID" | "PAID" | "EXPIRED" | "REFUNDED";

interface Order {
  id: string;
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
  providerOrderId: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  service: {
    id: number;
    providerId: number;
    name: string;
    platform: string;
    category: string;
    refill: boolean;
    cancel: boolean;
  };
  user: {
    name: string | null;
    phone: string | null;
  };
}

interface StatusStats {
  total: number;
  pending: number;
  needProcess: number;
  processing: number;
  completed: number;
  error: number;
  partial: number;
  cancelled: number;
}

// Status configuration
const statusConfig: Record<OrderStatus, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
  PENDING: { label: "Pending", color: "text-amber-700", bgColor: "bg-amber-50 border-amber-200", icon: <Clock className="h-3.5 w-3.5" /> },
  PROCESSING: { label: "Processing", color: "text-blue-700", bgColor: "bg-blue-50 border-blue-200", icon: <Loader2 className="h-3.5 w-3.5 animate-spin" /> },
  IN_PROGRESS: { label: "In Progress", color: "text-blue-700", bgColor: "bg-blue-50 border-blue-200", icon: <Loader2 className="h-3.5 w-3.5 animate-spin" /> },
  COMPLETED: { label: "Completed", color: "text-emerald-700", bgColor: "bg-emerald-50 border-emerald-200", icon: <CheckCircle className="h-3.5 w-3.5" /> },
  ERROR: { label: "Error", color: "text-red-700", bgColor: "bg-red-50 border-red-200", icon: <XCircle className="h-3.5 w-3.5" /> },
  CANCELLED: { label: "Cancelled", color: "text-gray-700", bgColor: "bg-gray-50 border-gray-200", icon: <Ban className="h-3.5 w-3.5" /> },
  PARTIAL: { label: "Partial", color: "text-orange-700", bgColor: "bg-orange-50 border-orange-200", icon: <AlertTriangle className="h-3.5 w-3.5" /> },
};

// Get display status based on order status and payment status
function getDisplayStatus(order: Order): { label: string; color: string; bgColor: string; icon: React.ReactNode } {
  // If payment is not paid and status is pending, show "Menunggu Pembayaran"
  if (order.status === "PENDING" && order.paymentStatus !== "PAID") {
    return {
      label: "Menunggu Pembayaran",
      color: "text-yellow-700",
      bgColor: "bg-yellow-50 border-yellow-200",
      icon: <Clock className="h-3.5 w-3.5" />,
    };
  }
  return statusConfig[order.status];
}

export default function OrderStatusPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [processingOrders, setProcessingOrders] = useState<Set<string>>(new Set());
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(false);
  const [autoSyncInterval, setAutoSyncInterval] = useState(60000);

  // Fetch orders
  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders/status");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
        setLastSync(new Date());
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Gagal memuat data pesanan");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    // Check auto sync status on mount
    fetch("/api/auto-sync")
      .then(res => res.json())
      .then(data => {
        setAutoSyncEnabled(data.started || false);
        setAutoSyncInterval(data.interval || 60000);
      })
      .catch(console.error);
  }, [fetchOrders]);

  // Toggle auto sync
  async function toggleAutoSync() {
    try {
      const res = await fetch("/api/auto-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: autoSyncEnabled ? "stop" : "start" }),
      });
      const data = await res.json();
      if (data.status === "started" || data.status === "already_running") {
        setAutoSyncEnabled(true);
        toast.success("Auto Sync diaktifkan - status akan di-sync otomatis setiap " + (autoSyncInterval / 1000) + " detik");
      } else {
        setAutoSyncEnabled(false);
        toast.info("Auto Sync dinonaktifkan");
      }
    } catch (error) {
      console.error("Toggle auto sync error:", error);
      toast.error("Gagal mengubah status Auto Sync");
    }
  }

  // Auto refresh with auto sync
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(async () => {
        // Auto sync statuses from v1pedia first
        try {
          await fetch("/api/orders/sync-status", { method: "PUT" });
        } catch (error) {
          console.error("Auto sync error:", error);
        }
        // Then fetch updated orders
        fetchOrders();
      }, refreshInterval * 1000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, fetchOrders]);

  // Calculate stats
  const stats: StatusStats = useMemo(() => {
    const pendingPaid = orders.filter(o => o.status === "PENDING" && o.paymentStatus === "PAID");
    return {
      total: orders.length,
      pending: pendingPaid.length,
      needProcess: pendingPaid.filter(o => !o.providerOrderId).length, // Orders that need to be sent to v1pedia
      processing: orders.filter(o => ["PROCESSING", "IN_PROGRESS"].includes(o.status)).length,
      completed: orders.filter(o => o.status === "COMPLETED").length,
      error: orders.filter(o => o.status === "ERROR").length,
      partial: orders.filter(o => o.status === "PARTIAL").length,
      cancelled: orders.filter(o => o.status === "CANCELLED").length,
    };
  }, [orders]);

  // Filter orders
  const filteredOrders = useMemo(() => {
    let filtered = orders;

    // Filter by status tab
    if (activeTab !== "all") {
      if (activeTab === "pending") {
        filtered = filtered.filter(o => o.status === "PENDING" && o.paymentStatus === "PAID");
      } else if (activeTab === "processing") {
        filtered = filtered.filter(o => ["PROCESSING", "IN_PROGRESS"].includes(o.status));
      } else if (activeTab === "completed") {
        filtered = filtered.filter(o => o.status === "COMPLETED");
      } else if (activeTab === "error") {
        filtered = filtered.filter(o => o.status === "ERROR");
      } else if (activeTab === "partial") {
        filtered = filtered.filter(o => o.status === "PARTIAL");
      }
    }

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(o =>
        o.id.toLowerCase().includes(query) ||
        o.target.toLowerCase().includes(query) ||
        o.service.name.toLowerCase().includes(query) ||
        o.providerOrderId?.includes(query) ||
        o.buyerName?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [orders, activeTab, searchQuery]);

  // Process single order to v1pedia
  async function processOrder(order: Order) {
    setProcessingOrders(prev => new Set(prev).add(order.id));
    try {
      const res = await fetch("/api/v1pedia/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: order.service.providerId,
          link: order.target,
          quantity: order.quantity,
          orderId: order.id,
        }),
      });

      const data = await res.json();
      if (res.ok && data.order_id) {
        toast.success(`Order ${order.id.slice(0, 8)}... berhasil diproses`);
        fetchOrders();
      } else {
        toast.error(data.error || "Gagal memproses order");
      }
    } catch (error) {
      console.error("Process error:", error);
      toast.error("Gagal memproses order");
    } finally {
      setProcessingOrders(prev => {
        const next = new Set(prev);
        next.delete(order.id);
        return next;
      });
    }
  }

  // Process all pending orders (only those not yet sent to v1pedia)
  async function processAllPending() {
    const pendingOrders = orders.filter(o => 
      o.status === "PENDING" && 
      o.paymentStatus === "PAID" && 
      !o.providerOrderId // Only process orders not yet sent to v1pedia
    );
    if (pendingOrders.length === 0) {
      toast.info("Tidak ada pesanan yang perlu diproses");
      return;
    }

    setBulkProcessing(true);
    let success = 0;
    let failed = 0;

    for (const order of pendingOrders) {
      try {
        const res = await fetch("/api/v1pedia/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceId: order.service.providerId,
            link: order.target,
            quantity: order.quantity,
            orderId: order.id,
          }),
        });

        if (res.ok) {
          success++;
        } else {
          failed++;
        }
      } catch {
        failed++;
      }
    }

    setBulkProcessing(false);
    toast.success(`Proses selesai: ${success} berhasil, ${failed} gagal`);
    fetchOrders();
  }

  // Sync status from v1pedia (bulk)
  async function syncAllStatus() {
    const ordersToSync = orders.filter(o => 
      o.providerOrderId && 
      o.paymentStatus === "PAID" &&
      ["PROCESSING", "IN_PROGRESS", "PENDING"].includes(o.status)
    );

    if (ordersToSync.length === 0) {
      toast.info("Tidak ada pesanan yang perlu di-sync");
      return;
    }

    setSyncing(true);
    setSyncProgress(0);

    let synced = 0;
    let completed = 0;
    let stillProcessing = 0;

    for (const order of ordersToSync) {
      try {
        const res = await fetch("/api/orders/sync-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: order.id }),
        });
        const data = await res.json();
        synced++;
        
        if (data.status === "COMPLETED") completed++;
        else if (["PROCESSING", "IN_PROGRESS", "PENDING"].includes(data.status)) stillProcessing++;
        
        setSyncProgress((synced / ordersToSync.length) * 100);
      } catch (error) {
        console.error("Sync error:", error);
      }
    }

    setSyncing(false);
    setSyncProgress(0);
    
    if (completed > 0) {
      toast.success(`Sync selesai: ${completed} selesai, ${stillProcessing} masih proses`);
    } else {
      toast.info(`${synced} pesanan di-sync, ${stillProcessing} masih dalam proses`);
    }
    
    fetchOrders();
  }

  // Sync single order status
  async function syncOrderStatus(order: Order) {
    if (!order.providerOrderId) {
      toast.error("Order belum diproses ke provider");
      return;
    }

    setProcessingOrders(prev => new Set(prev).add(order.id));
    try {
      const res = await fetch("/api/orders/sync-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });

      if (res.ok) {
        toast.success("Status berhasil di-update");
        fetchOrders();
      } else {
        toast.error("Gagal sync status");
      }
    } catch (error) {
      console.error("Sync error:", error);
      toast.error("Gagal sync status");
    } finally {
      setProcessingOrders(prev => {
        const next = new Set(prev);
        next.delete(order.id);
        return next;
      });
    }
  }

  // Refill order
  async function refillOrder(order: Order) {
    if (!order.providerOrderId) return;

    setProcessingOrders(prev => new Set(prev).add(order.id));
    try {
      const res = await fetch("/api/v1pedia/refill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.providerOrderId }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Refill berhasil diajukan");
      } else {
        toast.error(data.error || "Gagal refill");
      }
    } catch (error) {
      console.error("Refill error:", error);
      toast.error("Gagal refill");
    } finally {
      setProcessingOrders(prev => {
        const next = new Set(prev);
        next.delete(order.id);
        return next;
      });
    }
  }

  // Cancel order
  async function cancelOrder(order: Order) {
    if (!order.providerOrderId) return;

    setProcessingOrders(prev => new Set(prev).add(order.id));
    try {
      const res = await fetch("/api/v1pedia/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          orderId: order.providerOrderId,
          localOrderId: order.id,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Order berhasil di-cancel");
        fetchOrders();
      } else {
        toast.error(data.error || "Gagal cancel");
      }
    } catch (error) {
      console.error("Cancel error:", error);
      toast.error("Gagal cancel");
    } finally {
      setProcessingOrders(prev => {
        const next = new Set(prev);
        next.delete(order.id);
        return next;
      });
    }
  }

  // Retry single order (for ERROR status)
  async function retryOrder(order: Order) {
    setProcessingOrders(prev => new Set(prev).add(order.id));
    try {
      const res = await fetch("/api/orders/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(`Order ${order.id.slice(0, 8)}... berhasil di-retry`);
        fetchOrders();
      } else {
        toast.error(data.error || "Gagal retry order");
      }
    } catch (error) {
      console.error("Retry error:", error);
      toast.error("Gagal retry order");
    } finally {
      setProcessingOrders(prev => {
        const next = new Set(prev);
        next.delete(order.id);
        return next;
      });
    }
  }

  // Retry all ERROR orders
  async function retryAllErrors() {
    const errorOrders = orders.filter(o => o.status === "ERROR" && o.paymentStatus === "PAID");
    if (errorOrders.length === 0) {
      toast.info("Tidak ada order error untuk di-retry");
      return;
    }

    setBulkProcessing(true);
    try {
      const res = await fetch("/api/orders/retry", {
        method: "PATCH",
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(`Retry selesai: ${data.retried} berhasil, ${data.failed} gagal`);
        fetchOrders();
      } else {
        toast.error(data.error || "Gagal retry orders");
      }
    } catch (error) {
      console.error("Bulk retry error:", error);
      toast.error("Gagal retry orders");
    } finally {
      setBulkProcessing(false);
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    toast.success("Berhasil disalin!");
  }

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            Status Pemesanan
          </h1>
          <p className="text-muted-foreground">
            Monitor dan kelola status pesanan secara otomatis
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Auto Refresh Toggle */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border">
            <Switch
              id="auto-refresh"
              checked={autoRefresh}
              onCheckedChange={setAutoRefresh}
            />
            <Label htmlFor="auto-refresh" className="text-sm cursor-pointer">
              Auto Refresh
            </Label>
            {autoRefresh && (
              <span className="text-xs text-muted-foreground">({refreshInterval}s)</span>
            )}
          </div>
          {/* Last Sync */}
          {lastSync && (
            <span className="text-xs text-muted-foreground hidden md:inline">
              Sync: {formatRelativeTime(lastSync.toISOString())}
            </span>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setActiveTab("all")}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                <Package className="h-5 w-5 text-slate-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`cursor-pointer hover:border-amber-500/50 transition-colors ${activeTab === "pending" ? "border-amber-500" : ""}`} onClick={() => setActiveTab("pending")}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`cursor-pointer hover:border-blue-500/50 transition-colors ${activeTab === "processing" ? "border-blue-500" : ""}`} onClick={() => setActiveTab("processing")}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Processing</p>
                <p className="text-2xl font-bold text-blue-600">{stats.processing}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`cursor-pointer hover:border-emerald-500/50 transition-colors ${activeTab === "completed" ? "border-emerald-500" : ""}`} onClick={() => setActiveTab("completed")}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`cursor-pointer hover:border-red-500/50 transition-colors ${activeTab === "error" ? "border-red-500" : ""}`} onClick={() => setActiveTab("error")}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Error</p>
                <p className="text-2xl font-bold text-red-600">{stats.error}</p>
              </div>
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`cursor-pointer hover:border-orange-500/50 transition-colors ${activeTab === "partial" ? "border-orange-500" : ""}`} onClick={() => setActiveTab("partial")}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Partial</p>
                <p className="text-2xl font-bold text-orange-600">{stats.partial}</p>
              </div>
              <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari invoice, target, layanan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Button 
                variant="outline" 
                onClick={fetchOrders}
                disabled={syncing}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button
                variant="outline"
                onClick={syncAllStatus}
                disabled={syncing}
              >
                {syncing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Syncing... {Math.round(syncProgress)}%
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Sync Status
                  </>
                )}
              </Button>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={autoSyncEnabled ? "default" : "outline"}
                      onClick={toggleAutoSync}
                      className={autoSyncEnabled ? "bg-green-600 hover:bg-green-700" : ""}
                    >
                      {autoSyncEnabled ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Auto Sync ON
                        </>
                      ) : (
                        <>
                          <Clock className="h-4 w-4 mr-2" />
                          Auto Sync OFF
                        </>
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-xs">
                    <p className="font-semibold">Mode Testing (Localhost)</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Auto sync berjalan di browser. Untuk production gunakan Cron Job di VPS.
                      Interval: {autoSyncInterval / 1000} detik
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Button
                onClick={processAllPending}
                disabled={bulkProcessing || stats.needProcess === 0}
              >
                {bulkProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Proses Semua ({stats.needProcess})
                  </>
                )}
              </Button>
              {stats.error > 0 && (
                <Button
                  variant="destructive"
                  onClick={retryAllErrors}
                  disabled={bulkProcessing}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Retry Error ({stats.error})
                </Button>
              )}
            </div>
          </div>

          {/* Sync Progress */}
          {syncing && (
            <div className="mt-4">
              <Progress value={syncProgress} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Daftar Pesanan</CardTitle>
              <CardDescription>
                {filteredOrders.length} pesanan ditemukan
              </CardDescription>
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="all">Semua</TabsTrigger>
                <TabsTrigger value="pending" className="text-amber-600">Pending</TabsTrigger>
                <TabsTrigger value="processing" className="text-blue-600">Processing</TabsTrigger>
                <TabsTrigger value="completed" className="text-emerald-600">Completed</TabsTrigger>
                <TabsTrigger value="error" className="text-red-600">Error</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium">Tidak ada pesanan</h3>
              <p className="text-muted-foreground mt-1">
                {activeTab === "pending" 
                  ? "Semua pesanan sudah diproses"
                  : "Tidak ada pesanan dengan status ini"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[130px]">Invoice</TableHead>
                    <TableHead>Layanan</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead className="text-center">Qty</TableHead>
                    <TableHead className="text-center">Progress</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead>Waktu</TableHead>
                    <TableHead className="text-right w-[100px]">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => {
                    const isProcessing = processingOrders.has(order.id);
                    const progress = order.startCount && order.quantity 
                      ? Math.round(((order.quantity - (order.remains || 0)) / order.quantity) * 100)
                      : 0;

                    return (
                      <TableRow key={order.id} className="group">
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                              {order.id.slice(0, 10)}...
                            </code>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100"
                                    onClick={() => copyToClipboard(order.id)}
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Copy Invoice</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                          {order.providerOrderId && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <span className="text-[10px] text-muted-foreground">
                                API: {order.providerOrderId}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-4 w-4 opacity-0 group-hover:opacity-100"
                                onClick={() => copyToClipboard(order.providerOrderId!)}
                              >
                                <Copy className="h-2.5 w-2.5" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{getPlatformIcon(order.service.platform)}</span>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate max-w-[180px]">
                                {order.service.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {order.service.platform} • ID: {order.service.providerId}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm truncate max-w-[150px]">{order.target}</p>
                          {order.buyerName && (
                            <p className="text-xs text-muted-foreground">{order.buyerName}</p>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-medium">{order.quantity.toLocaleString()}</span>
                        </TableCell>
                        <TableCell className="text-center">
                          {order.startCount !== null ? (
                            <div className="space-y-1">
                              <Progress value={progress} className="h-1.5 w-16 mx-auto" />
                              <p className="text-xs text-muted-foreground">
                                {order.remains !== null ? `${order.remains} sisa` : `${progress}%`}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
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
                          <p className="text-xs text-muted-foreground">
                            {formatRelativeTime(order.createdAt)}
                          </p>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {/* Quick Actions based on status */}
                            {/* Only show Process button if order is PENDING, PAID, and NOT yet sent to v1pedia */}
                            {order.status === "PENDING" && order.paymentStatus === "PAID" && !order.providerOrderId && (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      size="sm"
                                      variant="default"
                                      className="h-8"
                                      onClick={() => processOrder(order)}
                                      disabled={isProcessing}
                                    >
                                      {isProcessing ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Play className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Proses ke API</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}

                            {order.providerOrderId && ["PENDING", "PROCESSING", "IN_PROGRESS"].includes(order.status) && (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-8"
                                      onClick={() => syncOrderStatus(order)}
                                      disabled={isProcessing}
                                    >
                                      {isProcessing ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <RefreshCw className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Sync Status</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}

                            {/* Retry button for ERROR orders */}
                            {order.status === "ERROR" && (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      className="h-8"
                                      onClick={() => retryOrder(order)}
                                      disabled={isProcessing}
                                    >
                                      {isProcessing ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <RotateCcw className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Retry Order</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}

                            {/* More Actions Dropdown */}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => {
                                  setSelectedOrder(order);
                                  setShowDetail(true);
                                }}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  Lihat Detail
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => syncOrderStatus(order)} disabled={!order.providerOrderId}>
                                  <RefreshCw className="h-4 w-4 mr-2" />
                                  Sync Status
                                </DropdownMenuItem>
                                {order.status === "ERROR" && (
                                  <DropdownMenuItem onClick={() => retryOrder(order)}>
                                    <RotateCcw className="h-4 w-4 mr-2" />
                                    Retry Order
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                {order.service.refill && order.providerOrderId && (
                                  <DropdownMenuItem onClick={() => refillOrder(order)}>
                                    <RotateCcw className="h-4 w-4 mr-2" />
                                    Refill Order
                                  </DropdownMenuItem>
                                )}
                                {order.service.cancel && order.providerOrderId && order.status !== "COMPLETED" && (
                                  <DropdownMenuItem 
                                    onClick={() => cancelOrder(order)}
                                    className="text-red-600"
                                  >
                                    <Ban className="h-4 w-4 mr-2" />
                                    Cancel Order
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Detail Dialog */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-2xl">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Detail Pesanan
                </DialogTitle>
                <DialogDescription>
                  Invoice: {selectedOrder.id}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Status Badge */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge 
                      variant="outline" 
                      className={`mt-1 ${statusConfig[selectedOrder.status].bgColor} ${statusConfig[selectedOrder.status].color} border gap-1`}
                    >
                      {statusConfig[selectedOrder.status].icon}
                      {statusConfig[selectedOrder.status].label}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Provider Order ID</p>
                    <p className="font-mono font-medium">
                      {selectedOrder.providerOrderId || "-"}
                    </p>
                  </div>
                </div>

                {/* Progress */}
                {selectedOrder.startCount !== null && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progress</span>
                      <span>
                        {selectedOrder.quantity - (selectedOrder.remains || 0)} / {selectedOrder.quantity}
                      </span>
                    </div>
                    <Progress 
                      value={((selectedOrder.quantity - (selectedOrder.remains || 0)) / selectedOrder.quantity) * 100} 
                      className="h-2" 
                    />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Start: {selectedOrder.startCount}</span>
                      <span>Remains: {selectedOrder.remains || 0}</span>
                    </div>
                  </div>
                )}

                {/* Order Info Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Package className="h-3 w-3" /> Layanan
                    </p>
                    <p className="text-sm font-medium">{selectedOrder.service.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedOrder.service.platform} • ID: {selectedOrder.service.providerId}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Target className="h-3 w-3" /> Target
                    </p>
                    <p className="text-sm font-medium break-all">{selectedOrder.target}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <User className="h-3 w-3" /> Pembeli
                    </p>
                    <p className="text-sm font-medium">{selectedOrder.buyerName || "-"}</p>
                    <p className="text-xs text-muted-foreground">{selectedOrder.user.phone}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Hash className="h-3 w-3" /> Quantity
                    </p>
                    <p className="text-sm font-medium">{selectedOrder.quantity.toLocaleString()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" /> Harga
                    </p>
                    <p className="text-sm font-medium">{formatCurrency(parseFloat(selectedOrder.priceSell))}</p>
                    <p className="text-xs text-emerald-600">
                      Profit: {formatCurrency(parseFloat(selectedOrder.profit))}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Waktu
                    </p>
                    <p className="text-sm font-medium">{formatRelativeTime(selectedOrder.createdAt)}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(selectedOrder.createdAt).toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>

                {/* Notes */}
                {selectedOrder.notes && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
                    <p className="text-sm text-red-700 dark:text-red-300 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      {selectedOrder.notes}
                    </p>
                  </div>
                )}

                {/* Features */}
                <div className="flex items-center gap-4">
                  {selectedOrder.service.refill && (
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Refill Available
                    </Badge>
                  )}
                  {selectedOrder.service.cancel && (
                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                      <Ban className="h-3 w-3 mr-1" />
                      Cancel Available
                    </Badge>
                  )}
                </div>
              </div>

              <DialogFooter className="gap-2">
                {selectedOrder.providerOrderId && (
                  <Button variant="outline" onClick={() => syncOrderStatus(selectedOrder)}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Sync Status
                  </Button>
                )}
                {selectedOrder.service.refill && selectedOrder.providerOrderId && (
                  <Button variant="outline" onClick={() => refillOrder(selectedOrder)}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Refill
                  </Button>
                )}
                <Button onClick={() => setShowDetail(false)}>Tutup</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-16" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-4">
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64" />
        </CardContent>
      </Card>
    </div>
  );
}
