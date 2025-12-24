"use client";

import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  ShoppingCart,
  Clock,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  RefreshCw,
  Wallet,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Package,
  Users,
  Eye,
  MousePointer,
  DollarSign,
  Zap,
  Plus,
  Settings,
  BarChart3,
  PieChart,
  Activity,
  Bell,
  CreditCard,
  Target,
  Award,
  Flame,
  Star,
  ArrowRight,
  ExternalLink,
  Timer,
  Ban,
  Loader2,
  ChevronRight,
  Sparkles,
  Calendar,
  Hash,
} from "lucide-react";
import { formatCurrency, formatNumber, formatRelativeTime, getPlatformIcon } from "@/lib/helpers";
import Link from "next/link";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// Types
interface DashboardStats {
  totalOrders: number;
  completedOrders: number;
  failedOrders: number;
  processingOrders: number;
  pendingOrders: number;
  unpaidOrders: number;
  totalRevenue: number;
  totalProfit: number;
  todayOrders: number;
  todayRevenue: number;
  todayProfit: number;
  yesterdayOrders: number;
  yesterdayRevenue: number;
  totalServices: number;
  activeServices: number;
  totalViews: number;
  totalClicks: number;
  recentOrders: Order[];
  topServices: TopService[];
  platformStats: PlatformStat[];
  dailyStats: DailyStat[];
  recentActivities: Activity[];
}

interface Order {
  id: string;
  buyerName: string | null;
  target: string;
  quantity: number;
  priceSell: string;
  profit: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  service: {
    name: string;
    platform: string;
  };
  user: {
    name: string | null;
    phone: string | null;
  };
}

interface TopService {
  id: number;
  name: string;
  platform: string;
  orderCount: number;
  revenue: number;
}

interface PlatformStat {
  platform: string;
  count: number;
  percentage: number;
}

interface DailyStat {
  date: string;
  orders: number;
  revenue: number;
  profit: number;
}

interface Activity {
  id: string;
  type: "order" | "payment" | "service" | "system";
  message: string;
  time: string;
  icon: string;
}

// Platform colors
const platformColors: Record<string, string> = {
  INSTAGRAM: "#E4405F",
  TIKTOK: "#000000",
  YOUTUBE: "#FF0000",
  FACEBOOK: "#1877F2",
  TWITTER: "#1DA1F2",
  TELEGRAM: "#0088CC",
  SPOTIFY: "#1DB954",
  OTHER: "#6B7280",
};

// Status colors
const statusConfig: Record<string, { color: string; bg: string; icon: React.ReactNode }> = {
  COMPLETED: { color: "text-emerald-600", bg: "bg-emerald-50", icon: <CheckCircle className="h-3 w-3" /> },
  PROCESSING: { color: "text-blue-600", bg: "bg-blue-50", icon: <Loader2 className="h-3 w-3 animate-spin" /> },
  IN_PROGRESS: { color: "text-blue-600", bg: "bg-blue-50", icon: <Loader2 className="h-3 w-3 animate-spin" /> },
  PENDING: { color: "text-amber-600", bg: "bg-amber-50", icon: <Clock className="h-3 w-3" /> },
  ERROR: { color: "text-red-600", bg: "bg-red-50", icon: <XCircle className="h-3 w-3" /> },
  CANCELLED: { color: "text-gray-600", bg: "bg-gray-50", icon: <Ban className="h-3 w-3" /> },
  PARTIAL: { color: "text-orange-600", bg: "bg-orange-50", icon: <AlertTriangle className="h-3 w-3" /> },
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [apiBalance, setApiBalance] = useState<number | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [days]);

  async function fetchDashboardData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard?days=${days}`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching dashboard:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchApiBalance() {
    setBalanceLoading(true);
    try {
      const res = await fetch("/api/v1pedia/balance");
      if (res.ok) {
        const data = await res.json();
        setApiBalance(data.balance);
      }
    } catch (error) {
      console.error("Error fetching balance:", error);
    } finally {
      setBalanceLoading(false);
    }
  }

  useEffect(() => {
    fetchApiBalance();
  }, []);

  // Calculate growth percentages
  const orderGrowth = useMemo(() => {
    if (!stats || stats.yesterdayOrders === 0) return 0;
    return ((stats.todayOrders - stats.yesterdayOrders) / stats.yesterdayOrders) * 100;
  }, [stats]);

  const revenueGrowth = useMemo(() => {
    if (!stats || stats.yesterdayRevenue === 0) return 0;
    return ((stats.todayRevenue - stats.yesterdayRevenue) / stats.yesterdayRevenue) * 100;
  }, [stats]);

  // Get period label
  const periodLabel = useMemo(() => {
    if (days === 0) return "Hari Ini";
    if (days === 7) return "7 Hari Terakhir";
    if (days === 30) return "30 Hari Terakhir";
    if (days === 90) return "90 Hari Terakhir";
    return `${days} Hari Terakhir`;
  }, [days]);

  // Get current hour greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Selamat Pagi";
    if (hour < 17) return "Selamat Siang";
    if (hour < 20) return "Selamat Sore";
    return "Selamat Malam";
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Gagal memuat data dashboard</p>
      </div>
    );
  }

  const successRate = stats.totalOrders > 0 
    ? ((stats.completedOrders / stats.totalOrders) * 100).toFixed(1) 
    : "0";

  const conversionRate = stats.totalViews > 0
    ? ((stats.totalOrders / stats.totalViews) * 100).toFixed(2)
    : "0";

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 p-6 text-white">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,rgba(255,255,255,0.5))]" />
        <div className="relative">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                {greeting}! <span className="text-2xl">👋</span>
              </h1>
              <p className="text-white/80 mt-1">
                Berikut ringkasan bisnis Anda hari ini
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Tabs value={days.toString()} onValueChange={(v) => setDays(parseInt(v))}>
                <TabsList className="bg-white/20 border-0">
                  <TabsTrigger value="0" className="text-white data-[state=active]:bg-white data-[state=active]:text-violet-700">Hari Ini</TabsTrigger>
                  <TabsTrigger value="7" className="text-white data-[state=active]:bg-white data-[state=active]:text-violet-700">7 Hari</TabsTrigger>
                  <TabsTrigger value="30" className="text-white data-[state=active]:bg-white data-[state=active]:text-violet-700">30 Hari</TabsTrigger>
                  <TabsTrigger value="90" className="text-white data-[state=active]:bg-white data-[state=active]:text-violet-700">90 Hari</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          {/* Today's Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="flex items-center gap-2 text-white/70 text-sm">
                <ShoppingCart className="h-4 w-4" />
                Pesanan Hari Ini
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold">{stats.todayOrders}</span>
                {orderGrowth !== 0 && (
                  <span className={`text-xs flex items-center ${orderGrowth > 0 ? "text-emerald-300" : "text-red-300"}`}>
                    {orderGrowth > 0 ? <TrendingUp className="h-3 w-3 mr-0.5" /> : <TrendingDown className="h-3 w-3 mr-0.5" />}
                    {Math.abs(orderGrowth).toFixed(0)}%
                  </span>
                )}
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="flex items-center gap-2 text-white/70 text-sm">
                <DollarSign className="h-4 w-4" />
                Omset Hari Ini
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold">{formatCurrency(stats.todayRevenue)}</span>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="flex items-center gap-2 text-white/70 text-sm">
                <TrendingUp className="h-4 w-4" />
                Profit Hari Ini
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold">{formatCurrency(stats.todayProfit)}</span>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="flex items-center gap-2 text-white/70 text-sm">
                <Timer className="h-4 w-4" />
                Menunggu Proses
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold">{stats.pendingOrders + stats.processingOrders}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      </div>

      {/* Alert Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Low Balance Alert */}
        {apiBalance !== null && apiBalance < 50000 && (
          <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-amber-800 dark:text-amber-200">Saldo API Menipis</h3>
                  <p className="text-sm text-amber-700 dark:text-amber-300 mt-0.5">
                    Saldo tersisa {formatCurrency(apiBalance)}. Segera top up untuk kelancaran layanan.
                  </p>
                  <Button size="sm" variant="outline" className="mt-2 border-amber-300 text-amber-700 hover:bg-amber-100" asChild>
                    <Link href="/dashboard/finance">Top Up Sekarang</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Failed Orders Alert */}
        {stats.failedOrders > 0 && (
          <Card className="border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-800">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-red-800 dark:text-red-200">{stats.failedOrders} Pesanan Gagal</h3>
                  <p className="text-sm text-red-700 dark:text-red-300 mt-0.5">
                    Ada pesanan yang perlu ditindaklanjuti.
                  </p>
                  <Button size="sm" variant="outline" className="mt-2 border-red-300 text-red-700 hover:bg-red-100" asChild>
                    <Link href="/dashboard/orders/history?status=error">Lihat Detail</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Unpaid Orders Alert */}
        {stats.unpaidOrders > 0 && (
          <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-800 dark:text-blue-200">{stats.unpaidOrders} Belum Bayar</h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-0.5">
                    Pesanan menunggu pembayaran customer.
                  </p>
                  <Button size="sm" variant="outline" className="mt-2 border-blue-300 text-blue-700 hover:bg-blue-100" asChild>
                    <Link href="/dashboard/orders/history?payment=unpaid">Lihat Detail</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Orders */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Pesanan</CardTitle>
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
              <ShoppingCart className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatNumber(stats.totalOrders)}</div>
            <p className="text-xs text-muted-foreground mt-1">{periodLabel}</p>
          </CardContent>
        </Card>

        {/* Success Rate */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Success Rate</CardTitle>
            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{successRate}%</div>
            <Progress value={parseFloat(successRate)} className="mt-2 h-1.5" />
            <p className="text-xs text-muted-foreground mt-1">
              {stats.completedOrders} dari {stats.totalOrders} pesanan
            </p>
          </CardContent>
        </Card>

        {/* Total Revenue */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Omset</CardTitle>
            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
              <Wallet className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">{periodLabel}</p>
          </CardContent>
        </Card>

        {/* Total Profit */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Profit</CardTitle>
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900">
              <TrendingUp className="h-4 w-4 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600">{formatCurrency(stats.totalProfit)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Margin: {stats.totalRevenue > 0 ? ((stats.totalProfit / stats.totalRevenue) * 100).toFixed(1) : 0}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Order Pipeline & API Balance */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Order Status Pipeline */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Order Pipeline
            </CardTitle>
            <CardDescription>Status pesanan dalam periode ini</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between gap-2">
              {/* Unpaid */}
              <div className="flex-1 text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-2">
                  <CreditCard className="h-7 w-7 text-gray-500" />
                </div>
                <div className="text-2xl font-bold">{stats.unpaidOrders}</div>
                <p className="text-xs text-muted-foreground">Belum Bayar</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              {/* Pending */}
              <div className="flex-1 text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-2">
                  <Clock className="h-7 w-7 text-amber-600" />
                </div>
                <div className="text-2xl font-bold">{stats.pendingOrders}</div>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              {/* Processing */}
              <div className="flex-1 text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-2">
                  <Loader2 className="h-7 w-7 text-blue-600 animate-spin" />
                </div>
                <div className="text-2xl font-bold">{stats.processingOrders}</div>
                <p className="text-xs text-muted-foreground">Processing</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              {/* Completed */}
              <div className="flex-1 text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-2">
                  <CheckCircle className="h-7 w-7 text-emerald-600" />
                </div>
                <div className="text-2xl font-bold">{stats.completedOrders}</div>
                <p className="text-xs text-muted-foreground">Selesai</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              {/* Failed */}
              <div className="flex-1 text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-2">
                  <XCircle className="h-7 w-7 text-red-600" />
                </div>
                <div className="text-2xl font-bold">{stats.failedOrders}</div>
                <p className="text-xs text-muted-foreground">Gagal</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Balance Card */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-red-500/10" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-orange-600" />
              Saldo API
            </CardTitle>
            <CardDescription>v1pedia.com</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {balanceLoading ? (
                <Skeleton className="h-9 w-32" />
              ) : apiBalance !== null ? (
                formatCurrency(apiBalance)
              ) : (
                "Error"
              )}
            </div>
            <div className="mt-4 flex gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={fetchApiBalance}
                disabled={balanceLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-1 ${balanceLoading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button size="sm" asChild>
                <Link href="/dashboard/finance">
                  <Plus className="h-4 w-4 mr-1" />
                  Top Up
                </Link>
              </Button>
            </div>
            {apiBalance !== null && apiBalance < 100000 && (
              <p className="text-xs text-amber-600 mt-3 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                Saldo menipis, segera top up
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Trend Pendapatan
            </CardTitle>
            <CardDescription>Omset & Profit harian</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.dailyStats}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    className="text-xs"
                    tick={{ fill: 'currentColor' }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: 'currentColor' }}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    name="Omset"
                    stroke="#8B5CF6" 
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="profit" 
                    name="Profit"
                    stroke="#10B981" 
                    fillOpacity={1} 
                    fill="url(#colorProfit)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Orders Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Trend Pesanan
            </CardTitle>
            <CardDescription>Jumlah pesanan harian</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.dailyStats}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    className="text-xs"
                    tick={{ fill: 'currentColor' }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: 'currentColor' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar 
                    dataKey="orders" 
                    name="Pesanan"
                    fill="#3B82F6" 
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Platform Distribution & Top Services */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Platform Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-primary" />
              Distribusi Platform
            </CardTitle>
            <CardDescription>Pesanan per platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] flex items-center">
              <ResponsiveContainer width="50%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={stats.platformStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="count"
                  >
                    {stats.platformStats.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={platformColors[entry.platform] || platformColors.OTHER} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {stats.platformStats.map((platform) => (
                  <div key={platform.platform} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="h-3 w-3 rounded-full" 
                        style={{ backgroundColor: platformColors[platform.platform] || platformColors.OTHER }}
                      />
                      <span className="text-sm flex items-center gap-1">
                        {getPlatformIcon(platform.platform)}
                        {platform.platform}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium">{platform.count}</span>
                      <span className="text-xs text-muted-foreground ml-1">({platform.percentage}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Services */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  Layanan Terlaris
                </CardTitle>
                <CardDescription>Top 5 berdasarkan jumlah pesanan</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/services/status">
                  Lihat Semua
                  <ArrowUpRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.topServices.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Belum ada data</p>
              ) : (
                stats.topServices.map((service, index) => (
                  <div key={service.id} className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                      index === 0 ? "bg-amber-100 text-amber-700" :
                      index === 1 ? "bg-gray-100 text-gray-700" :
                      index === 2 ? "bg-orange-100 text-orange-700" :
                      "bg-muted text-muted-foreground"
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{service.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{getPlatformIcon(service.platform)}</span>
                        <span>{service.platform}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{service.orderCount} order</p>
                      <p className="text-xs text-emerald-600">{formatCurrency(service.revenue)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders & Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Recent Orders */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  Pesanan Terbaru
                </CardTitle>
                <CardDescription>10 pesanan terakhir</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/orders/history">
                  Lihat Semua
                  <ArrowUpRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Belum ada pesanan
                </p>
              ) : (
                stats.recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-xl">{getPlatformIcon(order.service.platform)}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                            {order.id.slice(0, 10)}...
                          </code>
                          <Badge
                            variant="outline"
                            className={`text-xs ${statusConfig[order.status]?.bg} ${statusConfig[order.status]?.color} border-0`}
                          >
                            {statusConfig[order.status]?.icon}
                            <span className="ml-1">{order.status}</span>
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[200px]">
                          {order.service.name}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatCurrency(parseFloat(order.priceSell))}</p>
                      <p className="text-xs text-muted-foreground">{formatRelativeTime(order.createdAt)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
            <CardDescription>Akses cepat fitur utama</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start h-12" asChild>
              <Link href="/dashboard/orders/auto">
                <div className="p-1.5 rounded bg-blue-100 mr-3">
                  <Activity className="h-4 w-4 text-blue-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium">Status Pemesanan</p>
                  <p className="text-xs text-muted-foreground">Monitor & proses order</p>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start h-12" asChild>
              <Link href="/dashboard/orders/manual">
                <div className="p-1.5 rounded bg-purple-100 mr-3">
                  <Clock className="h-4 w-4 text-purple-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium">Pemesanan Manual</p>
                  <p className="text-xs text-muted-foreground">Input manual</p>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start h-12" asChild>
              <Link href="/dashboard/services/create">
                <div className="p-1.5 rounded bg-emerald-100 mr-3">
                  <Plus className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium">Tambah Layanan</p>
                  <p className="text-xs text-muted-foreground">Buat layanan baru</p>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start h-12" asChild>
              <Link href="/dashboard/services/sync">
                <div className="p-1.5 rounded bg-orange-100 mr-3">
                  <RefreshCw className="h-4 w-4 text-orange-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium">Sync API</p>
                  <p className="text-xs text-muted-foreground">Update dari v1pedia</p>
                </div>
              </Link>
            </Button>
            <Separator className="my-3" />
            <Button variant="outline" className="w-full justify-start h-12" asChild>
              <Link href="/dashboard/services/traffic">
                <div className="p-1.5 rounded bg-pink-100 mr-3">
                  <BarChart3 className="h-4 w-4 text-pink-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium">Traffic Analytics</p>
                  <p className="text-xs text-muted-foreground">Lihat performa</p>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start h-12" asChild>
              <Link href="/" target="_blank">
                <div className="p-1.5 rounded bg-cyan-100 mr-3">
                  <ExternalLink className="h-4 w-4 text-cyan-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium">Lihat Storefront</p>
                  <p className="text-xs text-muted-foreground">Buka halaman publik</p>
                </div>
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Service & Traffic Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Layanan</CardTitle>
            <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900">
              <Package className="h-4 w-4 text-indigo-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalServices}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.activeServices} aktif
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Views</CardTitle>
            <div className="p-2 rounded-lg bg-pink-100 dark:bg-pink-900">
              <Eye className="h-4 w-4 text-pink-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatNumber(stats.totalViews)}</div>
            <p className="text-xs text-muted-foreground mt-1">Di storefront</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Clicks</CardTitle>
            <div className="p-2 rounded-lg bg-cyan-100 dark:bg-cyan-900">
              <MousePointer className="h-4 w-4 text-cyan-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatNumber(stats.totalClicks)}</div>
            <p className="text-xs text-muted-foreground mt-1">Klik tombol order</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Conversion</CardTitle>
            <div className="p-2 rounded-lg bg-teal-100 dark:bg-teal-900">
              <Target className="h-4 w-4 text-teal-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{conversionRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">Views to orders</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Welcome Banner Skeleton */}
      <Skeleton className="h-[220px] rounded-2xl" />
      
      {/* Stats Cards Skeleton */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-8 rounded-lg" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-3 w-32 mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48 mt-1" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px]" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48 mt-1" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px]" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
