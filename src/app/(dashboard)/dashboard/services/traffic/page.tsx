"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3,
  Eye,
  MousePointerClick,
  ShoppingCart,
  TrendingUp,
  TrendingDown,
  Loader2,
  RefreshCw,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Activity,
  Target,
  Zap,
  AlertCircle,
  LayoutGrid,
  List,
  Percent,
  Award,
  Megaphone,
  Settings,
  ExternalLink,
} from "lucide-react";
import { formatCurrency, getPlatformIcon } from "@/lib/helpers";
import { toast } from "sonner";
import Link from "next/link";

interface TrafficStats {
  views: number;
  clicks: number;
  orders: number;
}

interface OrderStats {
  total: number;
  totalRevenue: number;
  totalProfit: number;
}

interface Service {
  id: number;
  providerId: number;
  name: string;
  category: string;
  platform: string;
  rateJual: string;
  rateAsli: string;
  minOrder: number;
  maxOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  showStats: boolean;
  trafficStats: TrafficStats | null;
  createdAt: string;
  orders?: {
    id: string;
    status: string;
    quantity: number;
    priceSell: string;
    profit: string;
  }[];
}

interface ServiceWithStats extends Service {
  orderStats: OrderStats;
  traffic: TrafficStats;
  conversionRate: number;
  clickRate: number;
  performanceScore: number;
}

interface PlatformStats {
  platform: string;
  services: number;
  views: number;
  clicks: number;
  orders: number;
  revenue: number;
  conversionRate: number;
  clickRate: number;
}

type SortField = "name" | "views" | "clicks" | "orders" | "conversion" | "score";
type SortOrder = "asc" | "desc";
type ViewMode = "table" | "grid";

// Calculate performance score (0-100)
function calculatePerformanceScore(service: {
  traffic: TrafficStats;
  clickRate: number;
  conversionRate: number;
  orderStats: OrderStats;
}): number {
  let score = 0;
  
  // Views contribution (max 25 points)
  if (service.traffic.views >= 1000) score += 25;
  else if (service.traffic.views >= 500) score += 20;
  else if (service.traffic.views >= 100) score += 15;
  else if (service.traffic.views >= 50) score += 10;
  else if (service.traffic.views > 0) score += 5;
  
  // CTR contribution (max 25 points)
  if (service.clickRate >= 10) score += 25;
  else if (service.clickRate >= 5) score += 20;
  else if (service.clickRate >= 2) score += 15;
  else if (service.clickRate >= 1) score += 10;
  else if (service.clickRate > 0) score += 5;
  
  // Conversion contribution (max 25 points)
  if (service.conversionRate >= 10) score += 25;
  else if (service.conversionRate >= 5) score += 20;
  else if (service.conversionRate >= 2) score += 15;
  else if (service.conversionRate >= 1) score += 10;
  else if (service.conversionRate > 0) score += 5;
  
  // Orders contribution (max 25 points)
  if (service.orderStats.total >= 50) score += 25;
  else if (service.orderStats.total >= 20) score += 20;
  else if (service.orderStats.total >= 10) score += 15;
  else if (service.orderStats.total >= 5) score += 10;
  else if (service.orderStats.total > 0) score += 5;
  
  return score;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-600 bg-emerald-100";
  if (score >= 60) return "text-blue-600 bg-blue-100";
  if (score >= 40) return "text-amber-600 bg-amber-100";
  if (score >= 20) return "text-orange-600 bg-orange-100";
  return "text-red-600 bg-red-100";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Fair";
  if (score >= 20) return "Poor";
  return "Critical";
}

export default function ServiceTrafficPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState<SortField>("score");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const res = await fetch("/api/services/traffic");
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      } else {
        toast.error("Gagal memuat data traffic");
      }
    } catch (error) {
      console.error("Error fetching traffic:", error);
      toast.error("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  async function toggleShowStats(serviceId: number, currentValue: boolean) {
    try {
      const res = await fetch("/api/services/traffic", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId, showStats: !currentValue }),
      });

      if (res.ok) {
        setServices(prev => prev.map(s => 
          s.id === serviceId ? { ...s, showStats: !currentValue } : s
        ));
        toast.success(`Stats ${!currentValue ? "ditampilkan" : "disembunyikan"}`);
      } else {
        toast.error("Gagal mengubah pengaturan");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Terjadi kesalahan");
    }
  }

  // Calculate stats for each service
  const servicesWithStats = useMemo((): ServiceWithStats[] => {
    return services.map(service => {
      const orders = service.orders || [];
      const orderStats: OrderStats = {
        total: orders.length,
        totalRevenue: orders.reduce((sum, o) => sum + parseFloat(o.priceSell || "0"), 0),
        totalProfit: orders.reduce((sum, o) => sum + parseFloat(o.profit || "0"), 0),
      };

      const traffic = service.trafficStats || { views: 0, clicks: 0, orders: 0 };
      const conversionRate = traffic.clicks > 0 ? (orderStats.total / traffic.clicks) * 100 : 0;
      const clickRate = traffic.views > 0 ? (traffic.clicks / traffic.views) * 100 : 0;

      const baseStats = { traffic, clickRate, conversionRate, orderStats };
      const performanceScore = calculatePerformanceScore(baseStats);

      return {
        ...service,
        orderStats,
        traffic,
        conversionRate,
        clickRate,
        performanceScore,
      };
    });
  }, [services]);

  // Filter and sort
  const filteredServices = useMemo(() => {
    let result = [...servicesWithStats];

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(s => 
        s.name.toLowerCase().includes(searchLower) ||
        s.category.toLowerCase().includes(searchLower) ||
        s.providerId.toString().includes(searchLower)
      );
    }

    if (platformFilter !== "all") {
      result = result.filter(s => s.platform === platformFilter);
    }

    if (statusFilter === "active") {
      result = result.filter(s => s.isActive);
    } else if (statusFilter === "inactive") {
      result = result.filter(s => !s.isActive);
    } else if (statusFilter === "featured") {
      result = result.filter(s => s.isFeatured);
    }

    result.sort((a, b) => {
      let aVal = 0, bVal = 0;
      
      switch (sortField) {
        case "name":
          return sortOrder === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
        case "views": aVal = a.traffic.views; bVal = b.traffic.views; break;
        case "clicks": aVal = a.traffic.clicks; bVal = b.traffic.clicks; break;
        case "orders": aVal = a.orderStats.total; bVal = b.orderStats.total; break;
        case "conversion": aVal = a.conversionRate; bVal = b.conversionRate; break;
        case "score": aVal = a.performanceScore; bVal = b.performanceScore; break;
      }
      
      return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
    });

    return result;
  }, [servicesWithStats, search, platformFilter, statusFilter, sortField, sortOrder]);

  // Overall stats
  const overallStats = useMemo(() => {
    const totalViews = servicesWithStats.reduce((sum, s) => sum + s.traffic.views, 0);
    const totalClicks = servicesWithStats.reduce((sum, s) => sum + s.traffic.clicks, 0);
    const totalOrders = servicesWithStats.reduce((sum, s) => sum + s.orderStats.total, 0);

    const avgCTR = totalViews > 0 ? (totalClicks / totalViews) * 100 : 0;
    const avgConversion = totalClicks > 0 ? (totalOrders / totalClicks) * 100 : 0;
    
    const activeServices = servicesWithStats.filter(s => s.isActive).length;
    const servicesNoTraffic = servicesWithStats.filter(s => s.isActive && s.traffic.views === 0).length;
    const avgViewsPerService = activeServices > 0 ? totalViews / activeServices : 0;

    // Find top platform
    const platformCounts: Record<string, number> = {};
    servicesWithStats.forEach(s => {
      platformCounts[s.platform] = (platformCounts[s.platform] || 0) + s.traffic.views;
    });
    const topPlatform = Object.entries(platformCounts).sort((a, b) => b[1] - a[1])[0];

    // Top performers
    const topByOrders = [...servicesWithStats].sort((a, b) => b.orderStats.total - a.orderStats.total).slice(0, 5);
    const topByScore = [...servicesWithStats].sort((a, b) => b.performanceScore - a.performanceScore).slice(0, 5);
    const topByConversion = [...servicesWithStats]
      .filter(s => s.traffic.clicks >= 10)
      .sort((a, b) => b.conversionRate - a.conversionRate)
      .slice(0, 5);

    // Insights
    const highViewsLowClicks = servicesWithStats
      .filter(s => s.traffic.views >= 50 && s.clickRate < 2)
      .sort((a, b) => b.traffic.views - a.traffic.views)
      .slice(0, 10);
    
    const highConversionLowViews = servicesWithStats
      .filter(s => s.conversionRate >= 5 && s.traffic.views < 100)
      .sort((a, b) => b.conversionRate - a.conversionRate)
      .slice(0, 10);
    
    const needsOptimization = servicesWithStats
      .filter(s => s.traffic.clicks >= 10 && s.conversionRate < 2)
      .sort((a, b) => b.traffic.clicks - a.traffic.clicks)
      .slice(0, 10);
    
    const noOrders = servicesWithStats
      .filter(s => s.isActive && s.orderStats.total === 0)
      .slice(0, 10);

    return {
      totalViews,
      totalClicks,
      totalOrders,
      avgCTR,
      avgConversion,
      activeServices,
      servicesNoTraffic,
      avgViewsPerService,
      topPlatform: topPlatform ? { name: topPlatform[0], views: topPlatform[1] } : null,
      topByOrders,
      topByScore,
      topByConversion,
      highViewsLowClicks,
      highConversionLowViews,
      needsOptimization,
      noOrders,
    };
  }, [servicesWithStats]);

  // Platform breakdown
  const platformStats = useMemo((): PlatformStats[] => {
    const platforms: Record<string, PlatformStats> = {};
    
    servicesWithStats.forEach(s => {
      if (!platforms[s.platform]) {
        platforms[s.platform] = {
          platform: s.platform,
          services: 0,
          views: 0,
          clicks: 0,
          orders: 0,
          revenue: 0,
          conversionRate: 0,
          clickRate: 0,
        };
      }
      platforms[s.platform].services++;
      platforms[s.platform].views += s.traffic.views;
      platforms[s.platform].clicks += s.traffic.clicks;
      platforms[s.platform].orders += s.orderStats.total;
      platforms[s.platform].revenue += s.orderStats.totalRevenue;
    });

    Object.values(platforms).forEach(p => {
      p.conversionRate = p.clicks > 0 ? (p.orders / p.clicks) * 100 : 0;
      p.clickRate = p.views > 0 ? (p.clicks / p.views) * 100 : 0;
    });

    return Object.values(platforms).sort((a, b) => b.views - a.views);
  }, [servicesWithStats]);

  const platforms = useMemo(() => [...new Set(services.map(s => s.platform))], [services]);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  }

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 text-muted-foreground" />;
    return sortOrder === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />;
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
            <BarChart3 className="h-6 w-6" />
            Traffic Layanan
          </h1>
          <p className="text-muted-foreground">
            Analisis performa dan traffic setiap layanan
          </p>
        </div>
        <Button variant="outline" onClick={fetchData}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Main Stats - Row 1 */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Views</p>
                <p className="text-3xl font-bold mt-1">{overallStats.totalViews.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg">
                <Eye className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Clicks</p>
                <p className="text-3xl font-bold mt-1">{overallStats.totalClicks.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                <MousePointerClick className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-teal-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Rata-rata CTR</p>
                <p className="text-3xl font-bold mt-1">{overallStats.avgCTR.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground">Click-Through Rate</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center shadow-lg">
                <Percent className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-green-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Rata-rata Conversion</p>
                <p className="text-3xl font-bold mt-1">{overallStats.avgConversion.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground">Click to Order</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center shadow-lg">
                <Target className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Stats - Row 2 */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Activity className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{overallStats.activeServices}</p>
                <p className="text-xs text-muted-foreground">Layanan Aktif</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{overallStats.servicesNoTraffic}</p>
                <p className="text-xs text-muted-foreground">Tanpa Traffic</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <span className="text-xl">{overallStats.topPlatform ? getPlatformIcon(overallStats.topPlatform.name) : "📊"}</span>
              </div>
              <div>
                <p className="text-lg font-bold">{overallStats.topPlatform?.name || "-"}</p>
                <p className="text-xs text-muted-foreground">Top Platform</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{Math.round(overallStats.avgViewsPerService)}</p>
                <p className="text-xs text-muted-foreground">Avg Views/Layanan</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conversion Funnel */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 border-b">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
                  <Zap className="h-4 w-4 text-white" />
                </div>
                Conversion Funnel
              </CardTitle>
              <CardDescription className="mt-1">Perjalanan pengunjung dari views hingga order</CardDescription>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-600">
                      {overallStats.totalViews > 0 
                        ? ((overallStats.totalOrders / overallStats.totalViews) * 100).toFixed(2) 
                        : 0}%
                    </p>
                    <p className="text-xs text-muted-foreground">Overall Conversion</p>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Views to Orders Conversion Rate</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {/* Desktop Funnel */}
          <div className="hidden md:block">
            <div className="relative">
              {/* Connection Lines */}
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-blue-200 via-purple-200 to-emerald-200 -translate-y-1/2 z-0 rounded-full" />
              
              <div className="relative z-10 flex items-center justify-between gap-4">
                {/* Step 1: Views */}
                <div className="flex-1 group">
                  <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border-2 border-blue-200 dark:border-blue-800 hover:border-blue-400 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="flex flex-col items-center text-center">
                      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg mb-3 group-hover:scale-110 transition-transform">
                        <Eye className="h-7 w-7 text-white" />
                      </div>
                      <span className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        {overallStats.totalViews.toLocaleString()}
                      </span>
                      <span className="text-sm font-medium text-muted-foreground mt-1">Total Views</span>
                      <div className="mt-3 px-3 py-1 bg-blue-50 dark:bg-blue-950 rounded-full">
                        <span className="text-xs font-medium text-blue-600 dark:text-blue-400">100%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Arrow 1 */}
                <div className="flex flex-col items-center px-2">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-full shadow-md">
                    <span className="text-sm font-bold">{overallStats.avgCTR.toFixed(1)}%</span>
                  </div>
                  <span className="text-xs text-muted-foreground mt-1">CTR</span>
                  <div className="flex items-center gap-1 mt-1 text-red-500">
                    <TrendingDown className="h-3 w-3" />
                    <span className="text-[10px] font-medium">-{(100 - overallStats.avgCTR).toFixed(1)}%</span>
                  </div>
                </div>

                {/* Step 2: Clicks */}
                <div className="flex-1 group">
                  <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border-2 border-purple-200 dark:border-purple-800 hover:border-purple-400 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="flex flex-col items-center text-center">
                      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg mb-3 group-hover:scale-110 transition-transform">
                        <MousePointerClick className="h-7 w-7 text-white" />
                      </div>
                      <span className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        {overallStats.totalClicks.toLocaleString()}
                      </span>
                      <span className="text-sm font-medium text-muted-foreground mt-1">Total Clicks</span>
                      <div className="mt-3 px-3 py-1 bg-purple-50 dark:bg-purple-950 rounded-full">
                        <span className="text-xs font-medium text-purple-600 dark:text-purple-400">{overallStats.avgCTR.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Arrow 2 */}
                <div className="flex flex-col items-center px-2">
                  <div className="bg-gradient-to-r from-purple-500 to-emerald-500 text-white px-4 py-2 rounded-full shadow-md">
                    <span className="text-sm font-bold">{overallStats.avgConversion.toFixed(1)}%</span>
                  </div>
                  <span className="text-xs text-muted-foreground mt-1">Conv.</span>
                  <div className="flex items-center gap-1 mt-1 text-red-500">
                    <TrendingDown className="h-3 w-3" />
                    <span className="text-[10px] font-medium">-{(100 - overallStats.avgConversion).toFixed(1)}%</span>
                  </div>
                </div>

                {/* Step 3: Orders */}
                <div className="flex-1 group">
                  <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border-2 border-emerald-200 dark:border-emerald-800 hover:border-emerald-400 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="flex flex-col items-center text-center">
                      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg mb-3 group-hover:scale-110 transition-transform">
                        <ShoppingCart className="h-7 w-7 text-white" />
                      </div>
                      <span className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                        {overallStats.totalOrders.toLocaleString()}
                      </span>
                      <span className="text-sm font-medium text-muted-foreground mt-1">Total Orders</span>
                      <div className="mt-3 px-3 py-1 bg-emerald-50 dark:bg-emerald-950 rounded-full">
                        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          {overallStats.totalViews > 0 ? ((overallStats.totalOrders / overallStats.totalViews) * 100).toFixed(2) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Funnel Visual Bar */}
            <div className="mt-8 space-y-2">
              <div className="flex items-center gap-3">
                <span className="w-16 text-xs text-muted-foreground text-right">Views</span>
                <div className="flex-1 h-8 bg-gradient-to-r from-blue-500 to-blue-400 rounded-lg relative overflow-hidden shadow-inner">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-white/20" />
                  <div className="absolute inset-0 flex items-center justify-center text-white text-sm font-medium">
                    {overallStats.totalViews.toLocaleString()}
                  </div>
                </div>
                <span className="w-16 text-xs font-medium">100%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-16 text-xs text-muted-foreground text-right">Clicks</span>
                <div className="flex-1 h-8 relative">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-lg relative overflow-hidden shadow-inner transition-all duration-500"
                    style={{ width: `${Math.max(overallStats.avgCTR, 2)}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-white/20" />
                    <div className="absolute inset-0 flex items-center justify-center text-white text-sm font-medium whitespace-nowrap px-2">
                      {overallStats.totalClicks.toLocaleString()}
                    </div>
                  </div>
                </div>
                <span className="w-16 text-xs font-medium">{overallStats.avgCTR.toFixed(1)}%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-16 text-xs text-muted-foreground text-right">Orders</span>
                <div className="flex-1 h-8 relative">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-lg relative overflow-hidden shadow-inner transition-all duration-500"
                    style={{ width: `${Math.max((overallStats.totalOrders / overallStats.totalViews) * 100, 1)}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-white/20" />
                    <div className="absolute inset-0 flex items-center justify-center text-white text-sm font-medium whitespace-nowrap px-2">
                      {overallStats.totalOrders.toLocaleString()}
                    </div>
                  </div>
                </div>
                <span className="w-16 text-xs font-medium">
                  {overallStats.totalViews > 0 ? ((overallStats.totalOrders / overallStats.totalViews) * 100).toFixed(2) : 0}%
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Funnel */}
          <div className="md:hidden space-y-4">
            {/* Step 1 */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-4 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center">
                    <Eye className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{overallStats.totalViews.toLocaleString()}</p>
                    <p className="text-sm opacity-90">Total Views</p>
                  </div>
                </div>
                <Badge className="bg-white/20 text-white border-0">100%</Badge>
              </div>
            </div>

            {/* Arrow */}
            <div className="flex items-center justify-center gap-2 py-1">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-300 to-transparent" />
              <div className="flex flex-col items-center">
                <ArrowDown className="h-4 w-4 text-muted-foreground" />
                <Badge variant="outline" className="mt-1">{overallStats.avgCTR.toFixed(1)}% CTR</Badge>
              </div>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-300 to-transparent" />
            </div>

            {/* Step 2 */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl p-4 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center">
                    <MousePointerClick className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{overallStats.totalClicks.toLocaleString()}</p>
                    <p className="text-sm opacity-90">Total Clicks</p>
                  </div>
                </div>
                <Badge className="bg-white/20 text-white border-0">{overallStats.avgCTR.toFixed(1)}%</Badge>
              </div>
            </div>

            {/* Arrow */}
            <div className="flex items-center justify-center gap-2 py-1">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-300 to-transparent" />
              <div className="flex flex-col items-center">
                <ArrowDown className="h-4 w-4 text-muted-foreground" />
                <Badge variant="outline" className="mt-1">{overallStats.avgConversion.toFixed(1)}% Conv</Badge>
              </div>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-300 to-transparent" />
            </div>

            {/* Step 3 */}
            <div className="bg-gradient-to-r from-emerald-500 to-green-600 rounded-xl p-4 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center">
                    <ShoppingCart className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{overallStats.totalOrders.toLocaleString()}</p>
                    <p className="text-sm opacity-90">Total Orders</p>
                  </div>
                </div>
                <Badge className="bg-white/20 text-white border-0">
                  {overallStats.totalViews > 0 ? ((overallStats.totalOrders / overallStats.totalViews) * 100).toFixed(2) : 0}%
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="all">Semua Layanan</TabsTrigger>
          <TabsTrigger value="top">Top Performer</TabsTrigger>
          <TabsTrigger value="platform">Per Platform</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        {/* All Services Tab */}
        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <CardTitle>Detail Traffic Layanan</CardTitle>
                  <CardDescription>{filteredServices.length} layanan ditampilkan</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant={viewMode === "table" ? "default" : "outline"} size="sm" onClick={() => setViewMode("table")}>
                    <List className="h-4 w-4" />
                  </Button>
                  <Button variant={viewMode === "grid" ? "default" : "outline"} size="sm" onClick={() => setViewMode("grid")}>
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-3 mt-4">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Cari layanan..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
                </div>
                <Select value={platformFilter} onValueChange={setPlatformFilter}>
                  <SelectTrigger className="w-full sm:w-[150px]">
                    <SelectValue placeholder="Platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Platform</SelectItem>
                    {platforms.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[130px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua</SelectItem>
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="inactive">Nonaktif</SelectItem>
                    <SelectItem value="featured">Unggulan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent>
              {viewMode === "table" ? (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="w-[280px]">
                          <Button variant="ghost" size="sm" onClick={() => handleSort("name")} className="-ml-3">
                            Layanan <SortIcon field="name" />
                          </Button>
                        </TableHead>
                        <TableHead className="text-center">
                          <Button variant="ghost" size="sm" onClick={() => handleSort("views")}>
                            Views <SortIcon field="views" />
                          </Button>
                        </TableHead>
                        <TableHead className="text-center">
                          <Button variant="ghost" size="sm" onClick={() => handleSort("clicks")}>
                            Clicks <SortIcon field="clicks" />
                          </Button>
                        </TableHead>
                        <TableHead className="text-center">
                          <Button variant="ghost" size="sm" onClick={() => handleSort("orders")}>
                            Orders <SortIcon field="orders" />
                          </Button>
                        </TableHead>
                        <TableHead className="text-center">
                          <Button variant="ghost" size="sm" onClick={() => handleSort("conversion")}>
                            Conv. <SortIcon field="conversion" />
                          </Button>
                        </TableHead>
                        <TableHead className="text-center">
                          <Button variant="ghost" size="sm" onClick={() => handleSort("score")}>
                            Score <SortIcon field="score" />
                          </Button>
                        </TableHead>
                        <TableHead className="text-center">Show Stats</TableHead>
                        <TableHead className="text-center">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredServices.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                            Tidak ada layanan ditemukan
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredServices.map((service) => (
                          <TableRow key={service.id} className="hover:bg-muted/30">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <span className="text-2xl">{getPlatformIcon(service.platform)}</span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium truncate max-w-[180px]">{service.name}</p>
                                    {!service.isActive && <Badge variant="secondary" className="text-[10px]">Off</Badge>}
                                    {service.isFeatured && <Badge className="text-[10px] bg-amber-500">★</Badge>}
                                  </div>
                                  <p className="text-xs text-muted-foreground truncate max-w-[180px]">{service.category}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex flex-col items-center">
                                <span className="font-medium">{service.traffic.views.toLocaleString()}</span>
                                <span className="text-[10px] text-muted-foreground">{service.clickRate.toFixed(1)}% CTR</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-center font-medium">{service.traffic.clicks.toLocaleString()}</TableCell>
                            <TableCell className="text-center font-semibold text-emerald-600">{service.orderStats.total}</TableCell>
                            <TableCell className="text-center">
                              <Badge variant={service.conversionRate >= 5 ? "default" : "secondary"}>
                                {service.conversionRate.toFixed(1)}%
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Badge className={`${getScoreColor(service.performanceScore)}`}>
                                      {service.performanceScore}
                                    </Badge>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{getScoreLabel(service.performanceScore)}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </TableCell>
                            <TableCell className="text-center">
                              <Switch checked={service.showStats} onCheckedChange={() => toggleShowStats(service.id, service.showStats)} />
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex items-center justify-center gap-1">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                                        <Link href={`/dashboard/services/status?edit=${service.id}`}>
                                          <Settings className="h-4 w-4" />
                                        </Link>
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Edit Layanan</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                                        <Link href={`/order/${service.id}`} target="_blank">
                                          <ExternalLink className="h-4 w-4" />
                                        </Link>
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Lihat di Storefront</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                  {filteredServices.map((service) => (
                    <Card key={service.id} className="overflow-hidden">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{getPlatformIcon(service.platform)}</span>
                            <div>
                              <CardTitle className="text-sm line-clamp-1">{service.name}</CardTitle>
                              <CardDescription className="text-xs line-clamp-1">{service.category}</CardDescription>
                            </div>
                          </div>
                          <Badge className={`${getScoreColor(service.performanceScore)} text-xs`}>
                            {service.performanceScore}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="p-2 rounded-lg bg-blue-50">
                            <p className="text-lg font-bold text-blue-600">{service.traffic.views}</p>
                            <p className="text-[10px] text-muted-foreground">Views</p>
                          </div>
                          <div className="p-2 rounded-lg bg-purple-50">
                            <p className="text-lg font-bold text-purple-600">{service.traffic.clicks}</p>
                            <p className="text-[10px] text-muted-foreground">Clicks</p>
                          </div>
                          <div className="p-2 rounded-lg bg-emerald-50">
                            <p className="text-lg font-bold text-emerald-600">{service.orderStats.total}</p>
                            <p className="text-[10px] text-muted-foreground">Orders</p>
                          </div>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">CTR: {service.clickRate.toFixed(1)}%</span>
                          <span className="text-muted-foreground">Conv: {service.conversionRate.toFixed(1)}%</span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t">
                          <span className="text-xs text-muted-foreground">Show Stats</span>
                          <Switch checked={service.showStats} onCheckedChange={() => toggleShowStats(service.id, service.showStats)} />
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="flex-1" asChild>
                            <Link href={`/dashboard/services/status?edit=${service.id}`}>
                              <Settings className="h-3 w-3 mr-1" /> Edit
                            </Link>
                          </Button>
                          <Button variant="outline" size="sm" className="flex-1" asChild>
                            <Link href={`/order/${service.id}`} target="_blank">
                              <ExternalLink className="h-3 w-3 mr-1" /> View
                            </Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Top Performers Tab */}
        <TabsContent value="top" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Top by Score */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-500" />
                  Top Performance Score
                </CardTitle>
                <CardDescription>Layanan dengan skor performa terbaik</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {overallStats.topByScore.map((service, i) => (
                  <div key={service.id} className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      i === 0 ? "bg-amber-100 text-amber-700" :
                      i === 1 ? "bg-gray-100 text-gray-700" :
                      i === 2 ? "bg-orange-100 text-orange-700" :
                      "bg-muted text-muted-foreground"
                    }`}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{service.name}</p>
                      <p className="text-xs text-muted-foreground">{service.platform}</p>
                    </div>
                    <Badge className={getScoreColor(service.performanceScore)}>
                      {service.performanceScore}
                    </Badge>
                  </div>
                ))}
                {overallStats.topByScore.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">Belum ada data</p>
                )}
              </CardContent>
            </Card>

            {/* Top by Orders */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-emerald-500" />
                  Top Orders
                </CardTitle>
                <CardDescription>Layanan dengan pesanan terbanyak</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {overallStats.topByOrders.map((service, i) => (
                  <div key={service.id} className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      i === 0 ? "bg-amber-100 text-amber-700" :
                      i === 1 ? "bg-gray-100 text-gray-700" :
                      i === 2 ? "bg-orange-100 text-orange-700" :
                      "bg-muted text-muted-foreground"
                    }`}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{service.name}</p>
                      <p className="text-xs text-muted-foreground">{service.platform}</p>
                    </div>
                    <span className="text-sm font-bold text-emerald-600">{service.orderStats.total}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Top by Conversion */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="h-4 w-4 text-purple-500" />
                  Top Conversion
                </CardTitle>
                <CardDescription>Conversion rate terbaik (min. 10 clicks)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {overallStats.topByConversion.map((service, i) => (
                  <div key={service.id} className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      i === 0 ? "bg-amber-100 text-amber-700" :
                      i === 1 ? "bg-gray-100 text-gray-700" :
                      i === 2 ? "bg-orange-100 text-orange-700" :
                      "bg-muted text-muted-foreground"
                    }`}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{service.name}</p>
                      <p className="text-xs text-muted-foreground">{service.traffic.clicks} clicks</p>
                    </div>
                    <Badge className="bg-purple-500">{service.conversionRate.toFixed(1)}%</Badge>
                  </div>
                ))}
                {overallStats.topByConversion.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">Belum ada layanan dengan 10+ clicks</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Platform Tab */}
        <TabsContent value="platform" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performa per Platform</CardTitle>
              <CardDescription>Breakdown traffic berdasarkan platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Platform</TableHead>
                      <TableHead className="text-center">Layanan</TableHead>
                      <TableHead className="text-center">Views</TableHead>
                      <TableHead className="text-center">Clicks</TableHead>
                      <TableHead className="text-center">CTR</TableHead>
                      <TableHead className="text-center">Orders</TableHead>
                      <TableHead className="text-center">Conv. Rate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {platformStats.map((stat) => (
                      <TableRow key={stat.platform}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{getPlatformIcon(stat.platform)}</span>
                            <span className="font-medium">{stat.platform}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">{stat.services}</TableCell>
                        <TableCell className="text-center">{stat.views.toLocaleString()}</TableCell>
                        <TableCell className="text-center">{stat.clicks.toLocaleString()}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={stat.clickRate >= 5 ? "default" : "secondary"}>
                            {stat.clickRate.toFixed(1)}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center font-semibold text-emerald-600">{stat.orders}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={stat.conversionRate >= 5 ? "default" : "secondary"}>
                            {stat.conversionRate.toFixed(1)}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Platform Visual Breakdown */}
              <div className="mt-6 space-y-3">
                <h4 className="font-medium text-sm">Traffic Distribution</h4>
                {platformStats.map(stat => {
                  const percentage = overallStats.totalViews > 0 ? (stat.views / overallStats.totalViews) * 100 : 0;
                  return (
                    <div key={stat.platform} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <span>{getPlatformIcon(stat.platform)}</span>
                          {stat.platform}
                        </span>
                        <span className="font-medium">{stat.views.toLocaleString()} ({percentage.toFixed(1)}%)</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* High Views Low Clicks - Need better CTR */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-amber-500" />
                  Perlu Tingkatkan CTR
                </CardTitle>
                <CardDescription>Views tinggi tapi CTR rendah (&lt;2%)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                  {overallStats.highViewsLowClicks.map(service => (
                    <div key={service.id} className="flex items-center justify-between p-2 rounded-lg bg-amber-50">
                      <div className="flex items-center gap-2">
                        <span>{getPlatformIcon(service.platform)}</span>
                        <span className="text-sm truncate max-w-[150px]">{service.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{service.traffic.views} views</p>
                        <p className="text-xs text-amber-600">{service.clickRate.toFixed(1)}% CTR</p>
                      </div>
                    </div>
                  ))}
                  {overallStats.highViewsLowClicks.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">CTR semua layanan baik 👍</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* High Conversion Low Views - Need promotion */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-blue-500" />
                  Perlu Promosi
                </CardTitle>
                <CardDescription>Conversion tinggi tapi views masih rendah</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                  {overallStats.highConversionLowViews.map(service => (
                    <div key={service.id} className="flex items-center justify-between p-2 rounded-lg bg-blue-50">
                      <div className="flex items-center gap-2">
                        <span>{getPlatformIcon(service.platform)}</span>
                        <span className="text-sm truncate max-w-[150px]">{service.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-emerald-600">{service.conversionRate.toFixed(1)}% conv</p>
                        <p className="text-xs text-blue-600">{service.traffic.views} views</p>
                      </div>
                    </div>
                  ))}
                  {overallStats.highConversionLowViews.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">Tidak ada layanan yang perlu promosi khusus</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Needs Optimization */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-red-500" />
                  Perlu Optimasi Conversion
                </CardTitle>
                <CardDescription>Banyak klik tapi conversion rendah (&lt;2%)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                  {overallStats.needsOptimization.map(service => (
                    <div key={service.id} className="flex items-center justify-between p-2 rounded-lg bg-red-50">
                      <div className="flex items-center gap-2">
                        <span>{getPlatformIcon(service.platform)}</span>
                        <span className="text-sm truncate max-w-[150px]">{service.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{service.traffic.clicks} clicks</p>
                        <p className="text-xs text-red-600">{service.conversionRate.toFixed(1)}% conv</p>
                      </div>
                    </div>
                  ))}
                  {overallStats.needsOptimization.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">Semua layanan memiliki conversion baik 👍</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* No Orders */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-gray-500" />
                  Belum Ada Pesanan
                </CardTitle>
                <CardDescription>Layanan aktif yang belum pernah dipesan</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                  {overallStats.noOrders.map(service => (
                    <div key={service.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <span>{getPlatformIcon(service.platform)}</span>
                        <span className="text-sm truncate max-w-[150px]">{service.name}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {service.traffic.views} views, {service.traffic.clicks} clicks
                      </div>
                    </div>
                  ))}
                  {overallStats.noOrders.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">Semua layanan sudah pernah dipesan 🎉</p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  Total: {servicesWithStats.filter(s => s.isActive && s.orderStats.total === 0).length} layanan
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Performance Score Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-blue-500" />
                Distribusi Performance Score
              </CardTitle>
              <CardDescription>Breakdown layanan berdasarkan skor performa</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-4">
                {[
                  { label: "Excellent", min: 80, max: 100, color: "bg-emerald-500" },
                  { label: "Good", min: 60, max: 79, color: "bg-blue-500" },
                  { label: "Fair", min: 40, max: 59, color: "bg-amber-500" },
                  { label: "Poor", min: 20, max: 39, color: "bg-orange-500" },
                  { label: "Critical", min: 0, max: 19, color: "bg-red-500" },
                ].map(({ label, min, max, color }) => {
                  const count = servicesWithStats.filter(s => s.performanceScore >= min && s.performanceScore <= max).length;
                  const percentage = servicesWithStats.length > 0 ? (count / servicesWithStats.length) * 100 : 0;
                  return (
                    <div key={label} className="text-center">
                      <div className={`h-24 rounded-lg ${color} flex items-end justify-center p-2 relative overflow-hidden`}>
                        <div className="absolute inset-0 bg-white/20" style={{ height: `${100 - percentage}%` }} />
                        <span className="text-white font-bold text-2xl relative z-10">{count}</span>
                      </div>
                      <p className="text-xs font-medium mt-2">{label}</p>
                      <p className="text-[10px] text-muted-foreground">{min}-{max}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
