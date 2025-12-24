"use client";

import { useState, useEffect, useMemo, useCallback, memo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Loader2,
  Send,
  Search,
  X,
  Check,
  Package,
  Database,
  Globe,
  Heart,
  RefreshCw,
  TrendingUp,
  History,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Shield,
  Target,
  Hash,
  Link as LinkIcon,
  BookmarkPlus,
  FileText,
  ArrowUpDown,
} from "lucide-react";
import { formatCurrency } from "@/lib/helpers";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface DatabaseService {
  id: number;
  providerId: number;
  name: string;
  platform: string;
  category: string;
  rateAsli: string;
  rateJual: string;
  minOrder: number;
  maxOrder: number;
  refill: boolean;
  cancel: boolean;
  isActive: boolean;
  averageTime?: string;
  description?: string;
}

interface V1PediaService {
  id: number;
  type: string;
  category_id: number;
  category_name: string;
  service_name: string;
  price: number;
  rate: number;
  min: number;
  max: number;
  refill: boolean;
  cancel: boolean;
  description?: string;
}

interface OrderTemplate {
  id: string;
  name: string;
  serviceId: number;
  sourceType: "database" | "v1pedia";
  target: string;
  quantity: number;
  createdAt: string;
}

interface RecentOrder {
  id: string;
  serviceName: string;
  target: string;
  quantity: number;
  price: number;
  status: string;
  createdAt: string;
}

const FAVORITES_KEY = "order_service_favorites";
const TEMPLATES_KEY = "order_templates";
const ITEMS_PER_PAGE = 20;

const QUANTITY_PRESETS = [100, 500, 1000, 2500, 5000, 10000];

function getPlatformColor(platform: string): string {
  const lc = platform.toLowerCase();
  if (lc.includes("instagram")) return "bg-gradient-to-r from-purple-500 to-pink-500";
  if (lc.includes("tiktok")) return "bg-gradient-to-r from-gray-900 to-gray-700";
  if (lc.includes("facebook")) return "bg-gradient-to-r from-blue-600 to-blue-500";
  if (lc.includes("youtube")) return "bg-gradient-to-r from-red-600 to-red-500";
  if (lc.includes("twitter") || lc.includes("x ")) return "bg-gradient-to-r from-sky-500 to-sky-400";
  if (lc.includes("telegram")) return "bg-gradient-to-r from-blue-400 to-blue-300";
  if (lc.includes("spotify")) return "bg-gradient-to-r from-green-600 to-green-500";
  if (lc.includes("shopee")) return "bg-gradient-to-r from-orange-500 to-orange-400";
  return "bg-gradient-to-r from-gray-500 to-gray-400";
}

function getPlatformIcon(platform: string): string {
  const lc = platform.toLowerCase();
  if (lc.includes("instagram")) return "📸";
  if (lc.includes("tiktok")) return "🎵";
  if (lc.includes("facebook")) return "👥";
  if (lc.includes("youtube")) return "▶️";
  if (lc.includes("twitter") || lc.includes("x ")) return "🐦";
  if (lc.includes("telegram")) return "✈️";
  if (lc.includes("spotify")) return "🎧";
  if (lc.includes("shopee")) return "🛒";
  return "📦";
}

const ServiceCard = memo(function ServiceCard({
  service,
  isSelected,
  isFavorite,
  onSelect,
  onToggleFavorite,
  sourceType,
}: {
  service: DatabaseService | V1PediaService;
  isSelected: boolean;
  isFavorite: boolean;
  onSelect: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
  sourceType: "database" | "v1pedia";
}) {
  const isDatabase = sourceType === "database";
  const dbService = service as DatabaseService;
  const apiService = service as V1PediaService;
  
  const name = isDatabase ? dbService.name : apiService.service_name;
  const platform = isDatabase ? dbService.platform : apiService.category_name;
  const price = isDatabase ? parseFloat(dbService.rateJual) : apiService.price;
  const modalPrice = isDatabase ? parseFloat(dbService.rateAsli) : apiService.price;
  const min = isDatabase ? dbService.minOrder : apiService.min;
  const max = isDatabase ? dbService.maxOrder : apiService.max;
  const refill = isDatabase ? dbService.refill : apiService.refill;
  const serviceId = isDatabase ? dbService.id : apiService.id;

  return (
    <div
      className={cn(
        "p-3 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md",
        isSelected 
          ? "border-primary bg-primary/5 shadow-lg ring-2 ring-primary/20" 
          : "border-transparent bg-card hover:border-muted-foreground/20"
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Badge className={cn(getPlatformColor(platform), "text-white text-[10px] px-2 py-0.5 border-0")}>
              {getPlatformIcon(platform)} {platform.split(" ")[0]}
            </Badge>
            <span className="text-xs font-mono text-muted-foreground">#{serviceId}</span>
            {refill && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 border-green-500 text-green-600 bg-green-50">
                <RefreshCw className="h-3 w-3 mr-0.5" /> Refill
              </Badge>
            )}
            {isDatabase && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 border-blue-500 text-blue-600 bg-blue-50">
                <Database className="h-3 w-3 mr-0.5" /> Lokal
              </Badge>
            )}
          </div>
          <p className="font-medium text-sm line-clamp-2 leading-snug">{name}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Target className="h-3 w-3" />
              {min.toLocaleString()} - {max.toLocaleString()}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          <Button 
            variant="ghost" 
            size="sm" 
            className={cn(
              "h-8 w-8 p-0 rounded-full transition-all",
              isFavorite ? "bg-pink-100 hover:bg-pink-200" : "hover:bg-muted"
            )} 
            onClick={onToggleFavorite}
          >
            <Heart className={cn(
              "h-4 w-4 transition-all",
              isFavorite ? "fill-red-500 text-red-500 scale-110" : "text-muted-foreground"
            )} />
          </Button>
          <div className="text-right">
            <p className="font-bold text-primary text-lg">{formatCurrency(price)}</p>
            <p className="text-[10px] text-muted-foreground">/1000</p>
          </div>
          {isDatabase && modalPrice !== price && (
            <p className="text-[10px] text-muted-foreground">
              Modal: {formatCurrency(modalPrice)}
            </p>
          )}
          {isSelected && (
            <div className="flex items-center gap-1 text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
              <Check className="h-3 w-3" />
              <span className="text-xs font-medium">Dipilih</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default function OrderServicePage() {
  const [sourceType, setSourceType] = useState<"database" | "v1pedia">("database");
  const [dbServices, setDbServices] = useState<DatabaseService[]>([]);
  const [apiServices, setApiServices] = useState<V1PediaService[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("id-asc");
  const [currentPage, setCurrentPage] = useState(1);
  
  const [selectedDbService, setSelectedDbService] = useState<DatabaseService | null>(null);
  const [selectedApiService, setSelectedApiService] = useState<V1PediaService | null>(null);
  
  const [favorites, setFavorites] = useState<{ database: number[]; v1pedia: number[] }>({ database: [], v1pedia: [] });
  const [templates, setTemplates] = useState<OrderTemplate[]>([]);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  
  const [formData, setFormData] = useState({
    target: "",
    quantity: "",
    notes: "",
    customRate: "",
    useCustomRate: false,
  });

  const selectedService = sourceType === "database" ? selectedDbService : selectedApiService;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const savedFavorites = localStorage.getItem(FAVORITES_KEY);
    const savedTemplates = localStorage.getItem(TEMPLATES_KEY);
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
    if (savedTemplates) setTemplates(JSON.parse(savedTemplates));
    fetchData();
    fetchRecentOrders();
  }, []);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, categoryFilter, sortBy, sourceType]);

  const categories = useMemo(() => {
    if (sourceType === "database") {
      return [...new Set(dbServices.map(s => s.category))].sort();
    } else {
      return [...new Set(apiServices.map(s => s.category_name))].sort();
    }
  }, [sourceType, dbServices, apiServices]);

  const filteredDbServices = useMemo(() => {
    let result = [...dbServices];
    
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      result = result.filter(s => 
        s.name.toLowerCase().includes(searchLower) ||
        s.platform.toLowerCase().includes(searchLower) ||
        s.category.toLowerCase().includes(searchLower) ||
        s.id.toString().includes(debouncedSearch)
      );
    }

    if (categoryFilter !== "all") {
      result = result.filter(s => s.category === categoryFilter);
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case "id-desc": return b.id - a.id;
        case "price-asc": return parseFloat(a.rateJual) - parseFloat(b.rateJual);
        case "price-desc": return parseFloat(b.rateJual) - parseFloat(a.rateJual);
        case "name-asc": return a.name.localeCompare(b.name);
        case "name-desc": return b.name.localeCompare(a.name);
        default: return a.id - b.id;
      }
    });

    return result;
  }, [dbServices, debouncedSearch, categoryFilter, sortBy]);

  const filteredApiServices = useMemo(() => {
    let result = [...apiServices];
    
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      result = result.filter(s => 
        s.service_name.toLowerCase().includes(searchLower) ||
        s.category_name.toLowerCase().includes(searchLower) ||
        s.id.toString().includes(debouncedSearch)
      );
    }

    if (categoryFilter !== "all") {
      result = result.filter(s => s.category_name === categoryFilter);
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case "id-desc": return b.id - a.id;
        case "price-asc": return a.price - b.price;
        case "price-desc": return b.price - a.price;
        case "name-asc": return a.service_name.localeCompare(b.service_name);
        case "name-desc": return b.service_name.localeCompare(a.service_name);
        default: return a.id - b.id;
      }
    });

    return result;
  }, [apiServices, debouncedSearch, categoryFilter, sortBy]);

  const filteredServices = sourceType === "database" ? filteredDbServices : filteredApiServices;

  const totalPages = Math.ceil(filteredServices.length / ITEMS_PER_PAGE);
  const paginatedServices = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredServices.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredServices, currentPage]);

  async function fetchData() {
    setLoading(true);
    try {
      const [dbRes, apiRes] = await Promise.all([
        fetch("/api/services/active"),
        fetch("/api/v1pedia/services"),
      ]);
      
      if (dbRes.ok) {
        const data = await dbRes.json();
        setDbServices(data);
      }
      
      if (apiRes.ok) {
        const data = await apiRes.json();
        setApiServices(data);
      }
      
      toast.success("Data layanan berhasil dimuat");
    } catch {
      toast.error("Gagal memuat data layanan");
    } finally {
      setLoading(false);
    }
  }

  async function fetchRecentOrders() {
    try {
      const res = await fetch("/api/orders?limit=5");
      if (res.ok) {
        const data = await res.json();
        setRecentOrders(data.orders?.slice(0, 5) || []);
      }
    } catch {
      console.error("Failed to fetch recent orders");
    }
  }

  const toggleFavorite = useCallback((id: number, type: "database" | "v1pedia", e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFavorites(prev => {
      const list = prev[type];
      const exists = list.includes(id);
      toast.success(exists ? "Dihapus dari favorit" : "Ditambahkan ke favorit");
      return {
        ...prev,
        [type]: exists ? list.filter(f => f !== id) : [...list, id],
      };
    });
  }, []);

  const selectService = useCallback((service: DatabaseService | V1PediaService, type: "database" | "v1pedia") => {
    if (type === "database") {
      const ds = service as DatabaseService;
      setSelectedDbService(ds);
      setSelectedApiService(null);
      setFormData(prev => ({
        ...prev,
        quantity: ds.minOrder.toString(),
        customRate: ds.rateJual,
      }));
    } else {
      const as = service as V1PediaService;
      setSelectedApiService(as);
      setSelectedDbService(null);
      setFormData(prev => ({
        ...prev,
        quantity: as.min.toString(),
        customRate: as.price.toString(),
      }));
    }
  }, []);

  const applyTemplate = useCallback((template: OrderTemplate) => {
    setSourceType(template.sourceType);
    setFormData(prev => ({
      ...prev,
      target: template.target,
      quantity: template.quantity.toString(),
    }));
    
    if (template.sourceType === "database") {
      const service = dbServices.find(s => s.id === template.serviceId);
      if (service) {
        setSelectedDbService(service);
        setSelectedApiService(null);
      }
    } else {
      const service = apiServices.find(s => s.id === template.serviceId);
      if (service) {
        setSelectedApiService(service);
        setSelectedDbService(null);
      }
    }
    
    toast.success(`Template "${template.name}" diterapkan`);
  }, [dbServices, apiServices]);

  const saveTemplate = useCallback(() => {
    if (!selectedService || !templateName.trim()) return;
    
    const newTemplate: OrderTemplate = {
      id: Date.now().toString(),
      name: templateName.trim(),
      serviceId: selectedService.id,
      sourceType,
      target: formData.target,
      quantity: parseInt(formData.quantity) || 0,
      createdAt: new Date().toISOString(),
    };
    
    setTemplates(prev => [newTemplate, ...prev].slice(0, 10));
    setTemplateName("");
    setShowTemplateDialog(false);
    toast.success("Template berhasil disimpan");
  }, [selectedService, sourceType, templateName, formData]);

  const deleteTemplate = useCallback((id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
    toast.success("Template dihapus");
  }, []);

  const { totalPrice, modalPrice, profit, margin } = useMemo(() => {
    if (!selectedService || !formData.quantity) {
      return { totalPrice: 0, modalPrice: 0, profit: 0, margin: 0 };
    }
    
    const quantity = parseInt(formData.quantity) || 0;
    let rate: number;
    let modal: number;
    
    if (sourceType === "database") {
      const ds = selectedService as DatabaseService;
      rate = formData.useCustomRate && formData.customRate 
        ? parseFloat(formData.customRate) 
        : parseFloat(ds.rateJual);
      modal = parseFloat(ds.rateAsli);
    } else {
      const as = selectedService as V1PediaService;
      rate = formData.useCustomRate && formData.customRate 
        ? parseFloat(formData.customRate) 
        : as.price;
      modal = as.price;
    }
    
    const total = (rate * quantity) / 1000;
    const modalTotal = (modal * quantity) / 1000;
    const profitAmount = total - modalTotal;
    const marginPercent = modal > 0 ? ((rate / modal) - 1) * 100 : 0;
    
    return { 
      totalPrice: total, 
      modalPrice: modalTotal, 
      profit: profitAmount, 
      margin: marginPercent 
    };
  }, [selectedService, sourceType, formData]);

  const validation = useMemo(() => {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    if (!selectedService) {
      errors.push("Pilih layanan terlebih dahulu");
    }
    
    if (!formData.target.trim()) {
      errors.push("Target (username/link) wajib diisi");
    }
    
    const quantity = parseInt(formData.quantity) || 0;
    if (quantity <= 0) {
      errors.push("Jumlah harus lebih dari 0");
    } else if (selectedService) {
      const min = sourceType === "database" 
        ? (selectedService as DatabaseService).minOrder 
        : (selectedService as V1PediaService).min;
      const max = sourceType === "database" 
        ? (selectedService as DatabaseService).maxOrder 
        : (selectedService as V1PediaService).max;
      
      if (quantity < min) {
        errors.push(`Jumlah minimum: ${min.toLocaleString()}`);
      }
      if (quantity > max) {
        errors.push(`Jumlah maksimum: ${max.toLocaleString()}`);
      }
    }
    
    if (profit < 0 && sourceType === "database") {
      warnings.push("Harga jual lebih rendah dari modal!");
    }
    
    return { errors, warnings, isValid: errors.length === 0 };
  }, [selectedService, sourceType, formData, profit]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validation.isValid) return;
    setShowConfirmDialog(true);
  }

  async function confirmOrder() {
    if (!selectedService) return;
    
    setSubmitting(true);
    setShowConfirmDialog(false);
    
    try {
      const endpoint = sourceType === "database" ? "/api/orders/manual" : "/api/orders/manual";
      const body = sourceType === "database" 
        ? {
            serviceId: (selectedService as DatabaseService).id,
            target: formData.target,
            quantity: parseInt(formData.quantity),
            notes: formData.notes,
            customRate: formData.useCustomRate ? parseFloat(formData.customRate) : undefined,
          }
        : {
            providerId: (selectedService as V1PediaService).id,
            target: formData.target,
            quantity: parseInt(formData.quantity),
            notes: formData.notes,
            isDirectApi: true,
          };
      
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast.success("Order berhasil dibuat!", {
          description: `${formData.quantity} untuk ${formData.target}`,
          action: {
            label: "Lihat",
            onClick: () => window.location.href = "/dashboard/orders/auto",
          },
        });
        setFormData({ target: "", quantity: "", notes: "", customRate: "", useCustomRate: false });
        setSelectedDbService(null);
        setSelectedApiService(null);
        fetchRecentOrders();
      } else {
        const data = await res.json();
        toast.error(data.error || "Gagal membuat order");
      }
    } catch (error) {
      console.error("Error creating order:", error);
      toast.error("Terjadi kesalahan saat membuat order");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10">
                <Send className="h-7 w-7 text-primary" />
              </div>
              Pemesanan Layanan
            </h1>
            <p className="text-muted-foreground mt-1">
              Buat pesanan dari database layanan atau langsung dari API V1pedia
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Layanan Database</p>
                  <p className="text-2xl font-bold">{dbServices.length}</p>
                </div>
                <Database className="h-8 w-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Layanan V1pedia</p>
                  <p className="text-2xl font-bold">{apiServices.length}</p>
                </div>
                <Globe className="h-8 w-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-pink-500 to-pink-600 text-white border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-pink-100 text-sm">Favorit</p>
                  <p className="text-2xl font-bold">{favorites.database.length + favorites.v1pedia.length}</p>
                </div>
                <Heart className="h-8 w-8 text-pink-200" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Template</p>
                  <p className="text-2xl font-bold">{templates.length}</p>
                </div>
                <FileText className="h-8 w-8 text-green-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Left Panel - Service Selection */}
          <div className="lg:col-span-3 space-y-4">
            {/* Source Tabs */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Pilih Layanan
                  </CardTitle>
                </div>
                
                <Tabs value={sourceType} onValueChange={(v) => setSourceType(v as "database" | "v1pedia")} className="mt-2">
                  <TabsList className="grid w-full grid-cols-2 h-12">
                    <TabsTrigger value="database" className="gap-2 text-sm">
                      <Database className="h-4 w-4" />
                      Database Layanan
                      <Badge variant="secondary" className="ml-1">{dbServices.length}</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="v1pedia" className="gap-2 text-sm">
                      <Globe className="h-4 w-4" />
                      Langsung V1pedia
                      <Badge variant="secondary" className="ml-1">{apiServices.length}</Badge>
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Search & Filters */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari nama, kategori, atau ID..."
                      className="pl-10 pr-10"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0" 
                        onClick={() => setSearch("")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Kategori</SelectItem>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full sm:w-[140px]">
                      <ArrowUpDown className="h-4 w-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="id-asc">ID (Asc)</SelectItem>
                      <SelectItem value="id-desc">ID (Desc)</SelectItem>
                      <SelectItem value="price-asc">Harga ↑</SelectItem>
                      <SelectItem value="price-desc">Harga ↓</SelectItem>
                      <SelectItem value="name-asc">Nama A-Z</SelectItem>
                      <SelectItem value="name-desc">Nama Z-A</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Service List */}
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                    <p className="text-muted-foreground">Memuat layanan...</p>
                  </div>
                ) : paginatedServices.length === 0 ? (
                  <div className="text-center py-16 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p className="font-medium">Tidak ada layanan ditemukan</p>
                    <p className="text-sm">Coba ubah filter atau kata kunci pencarian</p>
                  </div>
                ) : (
                  <>
                    <ScrollArea className="h-[400px] pr-4">
                      <div className="space-y-2">
                        {paginatedServices.map((service) => (
                          <ServiceCard
                            key={service.id}
                            service={service}
                            sourceType={sourceType}
                            isSelected={
                              sourceType === "database" 
                                ? selectedDbService?.id === service.id
                                : selectedApiService?.id === service.id
                            }
                            isFavorite={favorites[sourceType].includes(service.id)}
                            onSelect={() => selectService(service, sourceType)}
                            onToggleFavorite={(e) => toggleFavorite(service.id, sourceType, e)}
                          />
                        ))}
                      </div>
                    </ScrollArea>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between pt-2 border-t">
                        <p className="text-sm text-muted-foreground">
                          Hal {currentPage}/{totalPages} ({filteredServices.length} layanan)
                        </p>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setCurrentPage(p => p - 1)} 
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setCurrentPage(p => p + 1)} 
                            disabled={currentPage === totalPages}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            {/* Templates Section */}
            {templates.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Bookmark className="h-4 w-4" />
                    Template Tersimpan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {templates.map(template => (
                      <div 
                        key={template.id}
                        className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-lg group"
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-0 hover:bg-transparent"
                          onClick={() => applyTemplate(template)}
                        >
                          <span className="text-sm font-medium">{template.name}</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600"
                          onClick={() => deleteTemplate(template.id)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Panel - Order Form */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="sticky top-4">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Form Pemesanan
                </CardTitle>
                <CardDescription>
                  {selectedService 
                    ? `Pesan: ${sourceType === "database" 
                        ? (selectedService as DatabaseService).name.substring(0, 40) 
                        : (selectedService as V1PediaService).service_name.substring(0, 40)}...`
                    : "Pilih layanan terlebih dahulu"
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedService ? (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Selected Service Preview */}
                    <div className={cn(
                      "p-4 rounded-xl text-white",
                      getPlatformColor(
                        sourceType === "database" 
                          ? (selectedService as DatabaseService).platform 
                          : (selectedService as V1PediaService).category_name
                      )
                    )}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm line-clamp-2">
                            {sourceType === "database" 
                              ? (selectedService as DatabaseService).name 
                              : (selectedService as V1PediaService).service_name}
                          </p>
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <Badge variant="secondary" className="text-xs bg-white/20 hover:bg-white/30 border-0">
                              ID: {selectedService.id}
                            </Badge>
                            <Badge variant="secondary" className="text-xs bg-white/20 hover:bg-white/30 border-0">
                              {sourceType === "database" ? "Database" : "V1pedia API"}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Target Input */}
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <LinkIcon className="h-4 w-4 text-blue-500" />
                        Target (Username/Link)
                      </Label>
                      <Input
                        placeholder="Contoh: https://instagram.com/username atau @username"
                        value={formData.target}
                        onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                        className="h-11"
                      />
                    </div>

                    {/* Quantity Input */}
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Hash className="h-4 w-4 text-purple-500" />
                        Jumlah
                      </Label>
                      <Input
                        type="number"
                        placeholder="Masukkan jumlah"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        min={sourceType === "database" 
                          ? (selectedService as DatabaseService).minOrder 
                          : (selectedService as V1PediaService).min}
                        max={sourceType === "database" 
                          ? (selectedService as DatabaseService).maxOrder 
                          : (selectedService as V1PediaService).max}
                        className="h-11"
                      />
                      <p className="text-xs text-muted-foreground">
                        Min: {(sourceType === "database" 
                          ? (selectedService as DatabaseService).minOrder 
                          : (selectedService as V1PediaService).min).toLocaleString()} - Max: {(sourceType === "database" 
                          ? (selectedService as DatabaseService).maxOrder 
                          : (selectedService as V1PediaService).max).toLocaleString()}
                      </p>
                      
                      {/* Quick Quantity Buttons */}
                      <div className="flex flex-wrap gap-2 mt-2">
                        {QUANTITY_PRESETS.map(qty => (
                          <Button
                            key={qty}
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => setFormData({ ...formData, quantity: qty.toString() })}
                          >
                            {qty >= 1000 ? `${qty/1000}K` : qty}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-500" />
                        Catatan (Opsional)
                      </Label>
                      <Textarea
                        placeholder="Tambahkan catatan untuk order ini..."
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        rows={2}
                      />
                    </div>

                    {/* Advanced Options */}
                    {sourceType === "database" && (
                      <div className="space-y-3">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="w-full justify-between"
                          onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                        >
                          <span className="flex items-center gap-2">
                            <Settings2Icon className="h-4 w-4" />
                            Opsi Lanjutan
                          </span>
                          <ChevronDown className={cn(
                            "h-4 w-4 transition-transform",
                            showAdvancedOptions && "rotate-180"
                          )} />
                        </Button>
                        
                        {showAdvancedOptions && (
                          <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm">Custom Rate</Label>
                              <Switch
                                checked={formData.useCustomRate}
                                onCheckedChange={(c) => setFormData({ ...formData, useCustomRate: c })}
                              />
                            </div>
                            {formData.useCustomRate && (
                              <Input
                                type="number"
                                placeholder="Rate custom per 1000"
                                value={formData.customRate}
                                onChange={(e) => setFormData({ ...formData, customRate: e.target.value })}
                              />
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <Separator />

                    {/* Price Calculation */}
                    <div className="space-y-3 p-4 bg-muted/50 rounded-xl">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Harga per 1000</span>
                        <span className="font-medium">
                          {formatCurrency(
                            sourceType === "database" 
                              ? parseFloat((selectedService as DatabaseService).rateJual) 
                              : (selectedService as V1PediaService).price
                          )}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Jumlah Order</span>
                        <span className="font-medium">
                          {(parseInt(formData.quantity) || 0).toLocaleString()}
                        </span>
                      </div>
                      {sourceType === "database" && (
                        <>
                          <Separator />
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Total Modal</span>
                            <span className="text-orange-600 font-medium">
                              {formatCurrency(modalPrice)}
                            </span>
                          </div>
                        </>
                      )}
                      <Separator />
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">Total Harga</span>
                        <span className="text-xl font-bold text-primary">
                          {formatCurrency(totalPrice)}
                        </span>
                      </div>
                      {sourceType === "database" && profit !== 0 && (
                        <div className={cn(
                          "flex items-center justify-between text-sm p-2 rounded-lg",
                          profit >= 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        )}>
                          <span className="flex items-center gap-1">
                            {profit >= 0 ? <TrendingUp className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                            Estimasi Profit
                          </span>
                          <span className="font-bold">
                            {formatCurrency(profit)} ({margin.toFixed(1)}%)
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Validation Errors */}
                    {(validation.errors.length > 0 || validation.warnings.length > 0) && (
                      <div className="space-y-2">
                        {validation.errors.map((error, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                            <AlertCircle className="h-4 w-4 flex-shrink-0" />
                            {error}
                          </div>
                        ))}
                        {validation.warnings.map((warning, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm text-yellow-600 bg-yellow-50 p-2 rounded-lg">
                            <AlertCircle className="h-4 w-4 flex-shrink-0" />
                            {warning}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => setShowTemplateDialog(true)}
                            disabled={!formData.target || !formData.quantity}
                          >
                            <BookmarkPlus className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Simpan sebagai template</TooltipContent>
                      </Tooltip>
                      
                      <Button
                        type="submit"
                        className="flex-1 h-12 text-base"
                        disabled={!validation.isValid || submitting}
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Memproses...
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 h-5 w-5" />
                            Kirim Order
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center mx-auto mb-4">
                      <Package className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">Belum Ada Layanan Dipilih</h3>
                    <p className="text-muted-foreground text-sm mb-4">
                      Pilih layanan dari daftar di sebelah kiri untuk mulai membuat pesanan
                    </p>
                    <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Database className="h-4 w-4" />
                        <span>{dbServices.length} Database</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Globe className="h-4 w-4" />
                        <span>{apiServices.length} V1pedia</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Orders Preview */}
            {recentOrders.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <History className="h-4 w-4" />
                    Order Terakhir
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {recentOrders.slice(0, 3).map((order, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg text-sm">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{order.serviceName || "Order"}</p>
                          <p className="text-xs text-muted-foreground truncate">{order.target}</p>
                        </div>
                        <Badge variant={
                          order.status === "completed" ? "default" :
                          order.status === "processing" ? "secondary" :
                          order.status === "pending" ? "outline" : "destructive"
                        } className="text-xs">
                          {order.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Confirm Dialog */}
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Konfirmasi Pesanan
              </DialogTitle>
              <DialogDescription>
                Pastikan data pesanan sudah benar sebelum mengirim
              </DialogDescription>
            </DialogHeader>
            
            {selectedService && (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Layanan</span>
                    <span className="font-medium text-right max-w-[200px] truncate">
                      {sourceType === "database" 
                        ? (selectedService as DatabaseService).name 
                        : (selectedService as V1PediaService).service_name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sumber</span>
                    <Badge variant="outline">
                      {sourceType === "database" ? "Database Lokal" : "V1pedia API"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Target</span>
                    <span className="font-medium max-w-[200px] truncate">{formData.target}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Jumlah</span>
                    <span className="font-medium">{parseInt(formData.quantity).toLocaleString()}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg">
                    <span className="font-semibold">Total</span>
                    <span className="font-bold text-primary">{formatCurrency(totalPrice)}</span>
                  </div>
                </div>
                
                {sourceType === "v1pedia" && (
                  <div className="flex items-start gap-2 p-3 bg-yellow-50 text-yellow-800 rounded-lg text-sm">
                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <p>
                      Order akan langsung dikirim ke API V1pedia. Pastikan saldo API mencukupi.
                    </p>
                  </div>
                )}
              </div>
            )}
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
                Batal
              </Button>
              <Button onClick={confirmOrder} disabled={submitting}>
                {submitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Memproses...</>
                ) : (
                  <><CheckCircle2 className="mr-2 h-4 w-4" />Konfirmasi & Kirim</>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Save Template Dialog */}
        <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Bookmark className="h-5 w-5" />
                Simpan Template
              </DialogTitle>
              <DialogDescription>
                Simpan konfigurasi ini untuk digunakan kembali nanti
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nama Template</Label>
                <Input
                  placeholder="Contoh: Order IG Followers Rutin"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                />
              </div>
              
              <div className="p-3 bg-muted rounded-lg text-sm space-y-1">
                <p><strong>Layanan:</strong> {selectedService && (sourceType === "database" 
                  ? (selectedService as DatabaseService).name.substring(0, 30) 
                  : (selectedService as V1PediaService).service_name.substring(0, 30))}...</p>
                <p><strong>Target:</strong> {formData.target || "-"}</p>
                <p><strong>Jumlah:</strong> {formData.quantity || "-"}</p>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowTemplateDialog(false)}>
                Batal
              </Button>
              <Button onClick={saveTemplate} disabled={!templateName.trim()}>
                <BookmarkPlus className="mr-2 h-4 w-4" />
                Simpan Template
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

function Settings2Icon(props: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
    >
      <path d="M20 7h-9" />
      <path d="M14 17H5" />
      <circle cx="17" cy="17" r="3" />
      <circle cx="7" cy="7" r="3" />
    </svg>
  );
}
