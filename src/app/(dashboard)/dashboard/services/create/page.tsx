"use client";

import { useState, useEffect, useMemo, useCallback, memo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Loader2,
  Plus,
  Search,
  X,
  Check,
  Package,
  Tag,
  TrendingUp,
  Star,
  Zap,
  RefreshCw,
  Calculator,
  Eye,
  Sparkles,
  Shield,
  Clock,
  ArrowRight,
  Heart,
  History,
  Copy,
  Trash2,
  ArrowUpDown,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { formatCurrency } from "@/lib/helpers";
import { toast } from "sonner";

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

interface ServiceLabel {
  id: number;
  name: string;
  icon: string | null;
  color: string;
  bgColor: string;
  isActive: boolean;
}

interface ServiceTag {
  id: number;
  name: string;
  icon: string | null;
  color: string;
  bgColor: string;
  isActive: boolean;
}

const MARGIN_PRESETS = [
  { label: "10%", value: 1.1 },
  { label: "20%", value: 1.2 },
  { label: "30%", value: 1.3 },
  { label: "50%", value: 1.5 },
  { label: "100%", value: 2.0 },
];

const FAVORITES_KEY = "v1pedia_favorites";
const RECENT_KEY = "v1pedia_recent";
const MAX_RECENT = 10;
const ITEMS_PER_PAGE = 30;

function getPlatformColor(category: string): string {
  const lc = category.toLowerCase();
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

// Memoized Service Card - prevents unnecessary re-renders
const ServiceCard = memo(function ServiceCard({
  service,
  isSelected,
  isFavorite,
  onSelect,
  onToggleFavorite,
  onCopyId,
}: {
  service: V1PediaService;
  isSelected: boolean;
  isFavorite: boolean;
  onSelect: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
  onCopyId: (e: React.MouseEvent) => void;
}) {
  return (
    <div
      className={`p-3 rounded-lg border hover:bg-accent/50 cursor-pointer transition-all ${
        isSelected ? "bg-accent border-primary ring-1 ring-primary" : ""
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={`${getPlatformColor(service.category_name)} text-white text-[10px] px-1.5 py-0 border-0`}>
              {service.category_name.split(" ")[0]}
            </Badge>
            <span className="text-xs font-mono text-muted-foreground">#{service.id}</span>
            {service.refill && (
              <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 border-green-500 text-green-600">
                Refill
              </Badge>
            )}
          </div>
          <p className="font-medium text-sm mt-1.5 line-clamp-2">{service.service_name}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
            <span>Min: {service.min.toLocaleString()}</span>
            <span>Max: {service.max.toLocaleString()}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 hover:bg-pink-100" onClick={onToggleFavorite}>
              <Heart className={`h-4 w-4 transition-colors ${isFavorite ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
            </Button>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={onCopyId}>
              <Copy className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
          <p className="font-bold text-primary">{formatCurrency(service.price)}</p>
          <p className="text-[10px] text-muted-foreground">/1000</p>
          {isSelected && <Check className="h-5 w-5 text-green-500" />}
        </div>
      </div>
    </div>
  );
});

export default function CreateServicePage() {
  const [services, setServices] = useState<V1PediaService[]>([]);
  const [allLabels, setAllLabels] = useState<ServiceLabel[]>([]);
  const [allTags, setAllTags] = useState<ServiceTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedService, setSelectedService] = useState<V1PediaService | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [sortBy, setSortBy] = useState("id-asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [recentServices, setRecentServices] = useState<number[]>([]);

  const [formData, setFormData] = useState({
    customName: "",
    rateJual: "",
    description: "",
    averageTime: "",
    labelIds: [] as number[],
    tagIds: [] as number[],
    isFeatured: false,
    isActive: true,
    customNotes: "",
  });

  // Debounce search for performance
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load from localStorage and fetch data
  useEffect(() => {
    const savedFavorites = localStorage.getItem(FAVORITES_KEY);
    const savedRecent = localStorage.getItem(RECENT_KEY);
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
    if (savedRecent) setRecentServices(JSON.parse(savedRecent));
    fetchData();
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentServices));
  }, [recentServices]);

  const categories = useMemo(() => {
    return [...new Set(services.map(s => s.category_name))].sort();
  }, [services]);

  const filteredServices = useMemo(() => {
    let result = services;

    if (activeTab === "favorites") {
      const favSet = new Set(favorites);
      result = result.filter(s => favSet.has(s.id));
    } else if (activeTab === "recent") {
      const recentSet = new Set(recentServices);
      result = result.filter(s => recentSet.has(s.id));
      return result.sort((a, b) => recentServices.indexOf(a.id) - recentServices.indexOf(b.id));
    }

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

    return [...result].sort((a, b) => {
      switch (sortBy) {
        case "id-desc": return b.id - a.id;
        case "price-asc": return a.price - b.price;
        case "price-desc": return b.price - a.price;
        case "name-asc": return a.service_name.localeCompare(b.service_name);
        case "name-desc": return b.service_name.localeCompare(a.service_name);
        default: return a.id - b.id;
      }
    });
  }, [services, debouncedSearch, categoryFilter, sortBy, activeTab, favorites, recentServices]);

  const totalPages = Math.ceil(filteredServices.length / ITEMS_PER_PAGE);
  const paginatedServices = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredServices.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredServices, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, categoryFilter, sortBy, activeTab]);

  async function fetchData() {
    setLoading(true);
    try {
      const [servicesRes, labelsRes, tagsRes] = await Promise.all([
        fetch("/api/v1pedia/services"),
        fetch("/api/labels"),
        fetch("/api/tags"),
      ]);
      
      if (servicesRes.ok) {
        const data = await servicesRes.json();
        setServices(data);
        toast.success(`${data.length} layanan dimuat`);
      } else {
        toast.error("Gagal memuat layanan");
      }
      
      if (labelsRes.ok) {
        const labels = await labelsRes.json();
        setAllLabels(labels.filter((l: ServiceLabel) => l.isActive));
      }
      
      if (tagsRes.ok) {
        const tags = await tagsRes.json();
        setAllTags(tags.filter((t: ServiceTag) => t.isActive));
      }
    } catch {
      toast.error("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  const toggleFavorite = useCallback((id: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFavorites(prev => {
      const exists = prev.includes(id);
      toast.success(exists ? "Dihapus dari favorit" : "Ditambahkan ke favorit");
      return exists ? prev.filter(f => f !== id) : [...prev, id];
    });
  }, []);

  const selectService = useCallback((service: V1PediaService) => {
    setSelectedService(service);
    setRecentServices(prev => [service.id, ...prev.filter(id => id !== service.id)].slice(0, MAX_RECENT));
    setFormData({
      customName: service.service_name,
      rateJual: (service.price * 1.3).toFixed(0),
      description: service.description || "",
      averageTime: "",
      labelIds: [],
      tagIds: [],
      isFeatured: false,
      isActive: true,
      customNotes: "",
    });
  }, []);

  const copyServiceId = useCallback((id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id.toString());
    toast.success(`ID ${id} disalin`);
  }, []);

  function applyMargin(multiplier: number) {
    if (!selectedService) return;
    setFormData(prev => ({ ...prev, rateJual: (selectedService.price * multiplier).toFixed(0) }));
  }

  function toggleLabelId(labelId: number) {
    setFormData(prev => ({
      ...prev,
      labelIds: prev.labelIds.includes(labelId) ? prev.labelIds.filter(l => l !== labelId) : [...prev.labelIds, labelId]
    }));
  }

  function toggleTagId(tagId: number) {
    setFormData(prev => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId) ? prev.tagIds.filter(t => t !== tagId) : [...prev.tagIds, tagId]
    }));
  }

  const { profit, margin } = useMemo(() => {
    if (!selectedService || !formData.rateJual) return { profit: 0, margin: 0 };
    const jual = parseFloat(formData.rateJual);
    const modal = selectedService.price;
    return { profit: jual - modal, margin: ((jual / modal) - 1) * 100 };
  }, [selectedService, formData.rateJual]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService) return;

    setSaving(true);
    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: selectedService.id,
          name: formData.customName || selectedService.service_name,
          category: selectedService.category_name,
          type: selectedService.type,
          rateAsli: selectedService.price,
          rateJual: parseFloat(formData.rateJual),
          minOrder: selectedService.min,
          maxOrder: selectedService.max,
          refill: selectedService.refill,
          cancel: selectedService.cancel,
          description: formData.description,
          averageTime: formData.averageTime || null,
          labelIds: formData.labelIds,
          tagIds: formData.tagIds,
          isFeatured: formData.isFeatured,
          isActive: formData.isActive,
          customNotes: formData.customNotes ? formData.customNotes.split("\n").filter(n => n.trim()) : [],
        }),
      });

      if (res.ok) {
        toast.success("Layanan berhasil ditambahkan!");
        setSelectedService(null);
        setFormData({ customName: "", rateJual: "", description: "", averageTime: "", labelIds: [], tagIds: [], isFeatured: false, isActive: true, customNotes: "" });
      } else {
        const data = await res.json();
        const errorMsg = data.details ? `${data.error}: ${data.details}` : data.error;
        toast.error(errorMsg || "Gagal menambahkan layanan");
        console.error("Create service error:", data);
      }
    } catch (err) {
      console.error("Create service exception:", err);
      toast.error("Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Buat Layanan Baru</h1>
          <p className="text-muted-foreground mt-1">
            Pilih layanan dari API V1pedia dan kustomisasi untuk website Anda
          </p>
        </div>
        <Button variant="outline" onClick={fetchData} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Total Layanan</p>
                <p className="text-2xl font-bold">{services.length}</p>
              </div>
              <Package className="h-8 w-8 text-blue-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Kategori</p>
                <p className="text-2xl font-bold">{categories.length}</p>
              </div>
              <Tag className="h-8 w-8 text-purple-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-pink-500 to-pink-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-pink-100 text-sm">Favorit</p>
                <p className="text-2xl font-bold">{favorites.length}</p>
              </div>
              <Heart className="h-8 w-8 text-pink-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Hasil Filter</p>
                <p className="text-2xl font-bold">{filteredServices.length}</p>
              </div>
              <Search className="h-8 w-8 text-green-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Dipilih</p>
                <p className="text-2xl font-bold">{selectedService ? "1" : "0"}</p>
              </div>
              <Check className="h-8 w-8 text-orange-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Left Panel - Service List */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Pilih Layanan
                  </CardTitle>
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <TabsList>
                      <TabsTrigger value="all" className="gap-2">
                        <Package className="h-4 w-4" />
                        Semua
                      </TabsTrigger>
                      <TabsTrigger value="favorites" className="gap-2">
                        <Heart className="h-4 w-4" />
                        Favorit ({favorites.length})
                      </TabsTrigger>
                      <TabsTrigger value="recent" className="gap-2">
                        <History className="h-4 w-4" />
                        Terakhir ({recentServices.length})
                      </TabsTrigger>
                    </TabsList>
                    {activeTab === "favorites" && favorites.length > 0 && (
                      <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600" onClick={() => { setFavorites([]); toast.success("Favorit dihapus"); }}>
                        <Trash2 className="h-4 w-4 mr-1" />
                        Hapus Semua
                      </Button>
                    )}
                  </div>
                </Tabs>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Search & Filters */}
              {activeTab === "all" && (
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari nama, kategori, atau ID..."
                      className="pl-10"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                      <Button variant="ghost" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0" onClick={() => setSearch("")}>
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
                    <SelectTrigger className="w-full sm:w-[150px]">
                      <ArrowUpDown className="h-4 w-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="id-asc">ID (Asc)</SelectItem>
                      <SelectItem value="id-desc">ID (Desc)</SelectItem>
                      <SelectItem value="price-asc">Harga (Low)</SelectItem>
                      <SelectItem value="price-desc">Harga (High)</SelectItem>
                      <SelectItem value="name-asc">Nama (A-Z)</SelectItem>
                      <SelectItem value="name-desc">Nama (Z-A)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Service List */}
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Memuat layanan...</p>
                </div>
              ) : paginatedServices.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p className="font-medium">Tidak ada layanan</p>
                  <p className="text-sm">Coba ubah filter pencarian</p>
                </div>
              ) : (
                <>
                  <ScrollArea className="h-[450px] pr-4">
                    <div className="space-y-2">
                      {paginatedServices.map(service => (
                        <ServiceCard
                          key={service.id}
                          service={service}
                          isSelected={selectedService?.id === service.id}
                          isFavorite={favorites.includes(service.id)}
                          onSelect={() => selectService(service)}
                          onToggleFavorite={(e) => toggleFavorite(service.id, e)}
                          onCopyId={(e) => copyServiceId(service.id, e)}
                        />
                      ))}
                    </div>
                  </ScrollArea>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between pt-2 border-t">
                      <p className="text-sm text-muted-foreground">
                        Halaman {currentPage} dari {totalPages} ({filteredServices.length} layanan)
                      </p>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Configuration */}
        <div className="lg:col-span-2">
          <Card className="sticky top-4">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Konfigurasi Layanan
              </CardTitle>
              <CardDescription>
                {selectedService ? "Atur detail dan harga jual" : "Pilih layanan terlebih dahulu"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedService ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Selected Service Info */}
                  <div className={`p-4 rounded-lg ${getPlatformColor(selectedService.category_name)} text-white`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm line-clamp-2">{selectedService.service_name}</p>
                        <p className="text-xs opacity-80 mt-1">{selectedService.category_name}</p>
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <Badge variant="secondary" className="text-xs bg-white/20 hover:bg-white/30 border-0">
                            ID: {selectedService.id}
                          </Badge>
                          <Badge variant="secondary" className="text-xs bg-white/20 hover:bg-white/30 border-0">
                            {selectedService.min.toLocaleString()} - {selectedService.max.toLocaleString()}
                          </Badge>
                          {selectedService.refill && (
                            <Badge className="text-xs bg-green-400/30 border-0">Refill</Badge>
                          )}
                        </div>
                      </div>
                      <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0 text-white hover:bg-white/20" onClick={(e) => toggleFavorite(selectedService.id, e)}>
                        <Heart className={`h-5 w-5 ${favorites.includes(selectedService.id) ? "fill-white" : ""}`} />
                      </Button>
                    </div>
                  </div>

                  {/* Custom Name */}
                  <div className="space-y-2">
                    <Label>Nama Layanan (Kustom)</Label>
                    <Input
                      value={formData.customName}
                      onChange={(e) => setFormData({ ...formData, customName: e.target.value })}
                      placeholder="Nama yang ditampilkan di website"
                    />
                  </div>

                  {/* Pricing */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Harga & Margin</Label>
                      <Button type="button" variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setShowPreview(true)}>
                        <Calculator className="h-3 w-3 mr-1" />
                        Kalkulator
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-muted/50 text-center">
                        <p className="text-xs text-muted-foreground">Harga Modal</p>
                        <p className="font-bold text-lg">{formatCurrency(selectedService.price)}</p>
                        <p className="text-xs text-muted-foreground">/1000</p>
                      </div>
                      <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-center">
                        <p className="text-xs text-muted-foreground">Harga Jual</p>
                        <Input
                          type="number"
                          value={formData.rateJual}
                          onChange={(e) => setFormData({ ...formData, rateJual: e.target.value })}
                          className="h-8 text-lg font-bold border-0 bg-transparent text-center"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {MARGIN_PRESETS.map(p => (
                        <Button key={p.label} type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={() => applyMargin(p.value)}>
                          +{p.label}
                        </Button>
                      ))}
                    </div>

                    <div className={`p-3 rounded-lg flex items-center justify-between ${margin >= 0 ? "bg-green-500/10 border border-green-500/20" : "bg-red-500/10 border border-red-500/20"}`}>
                      <div className="flex items-center gap-2">
                        {margin >= 0 ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <AlertCircle className="h-4 w-4 text-red-500" />}
                        <span className="text-sm">Profit/1000:</span>
                      </div>
                      <span className={`font-bold ${margin >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {formatCurrency(profit)} ({margin.toFixed(1)}%)
                      </span>
                    </div>
                  </div>

                  <Separator />

                  {/* Average Time */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-blue-500" />
                      Waktu Rata-rata
                    </Label>
                    <Input
                      value={formData.averageTime}
                      onChange={(e) => setFormData({ ...formData, averageTime: e.target.value })}
                      placeholder="Contoh: 1-2 jam, 30 menit"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label>Deskripsi</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Deskripsi layanan..."
                      rows={2}
                    />
                  </div>

                  {/* Label */}
                  <div className="space-y-2">
                    <Label>Label</Label>
                    <p className="text-xs text-muted-foreground">Label ditampilkan sebagai badge di pojok card (bisa pilih banyak)</p>
                    <div className="flex flex-wrap gap-2">
                      {allLabels.map(label => {
                        const isSelected = formData.labelIds.includes(label.id);
                        return (
                          <Badge
                            key={label.id}
                            variant="outline"
                            className={`cursor-pointer transition-all ${isSelected ? "ring-2 ring-primary ring-offset-1" : ""}`}
                            style={{ 
                              backgroundColor: isSelected ? label.bgColor : undefined,
                              color: isSelected ? label.color : undefined,
                              borderColor: label.color,
                            }}
                            onClick={() => toggleLabelId(label.id)}
                          >
                            {label.name}
                            {isSelected && <X className="h-3 w-3 ml-1" />}
                          </Badge>
                        );
                      })}
                    </div>
                    {allLabels.length === 0 && (
                      <p className="text-xs text-muted-foreground">
                        Belum ada label. <a href="/dashboard/services/labels-tags" className="text-primary hover:underline">Buat label baru</a>
                      </p>
                    )}
                  </div>

                  {/* Tags */}
                  <div className="space-y-2">
                    <Label>Tags</Label>
                    <p className="text-xs text-muted-foreground">Tags ditampilkan di dalam card layanan</p>
                    <div className="flex flex-wrap gap-2">
                      {allTags.map(tag => {
                        const isSelected = formData.tagIds.includes(tag.id);
                        return (
                          <Badge
                            key={tag.id}
                            variant="outline"
                            className={`cursor-pointer transition-all ${isSelected ? "ring-2 ring-primary ring-offset-1" : ""}`}
                            style={{ 
                              backgroundColor: isSelected ? tag.bgColor : undefined,
                              color: isSelected ? tag.color : undefined,
                              borderColor: tag.color,
                            }}
                            onClick={() => toggleTagId(tag.id)}
                          >
                            {tag.name}
                            {isSelected && <X className="h-3 w-3 ml-1" />}
                          </Badge>
                        );
                      })}
                    </div>
                    {allTags.length === 0 && (
                      <p className="text-xs text-muted-foreground">
                        Belum ada tag. <a href="/dashboard/services/labels-tags" className="text-primary hover:underline">Buat tag baru</a>
                      </p>
                    )}
                  </div>

                  {/* Notes */}
                  <div className="space-y-2">
                    <Label>Catatan Pemesanan <span className="text-xs text-muted-foreground">(1 per baris)</span></Label>
                    <Textarea
                      value={formData.customNotes}
                      onChange={(e) => setFormData({ ...formData, customNotes: e.target.value })}
                      placeholder="Akun harus public&#10;Username tanpa @"
                      rows={2}
                      className="text-sm"
                    />
                  </div>

                  <Separator />

                  {/* Toggles */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <div>
                          <Label className="cursor-pointer">Featured</Label>
                          <p className="text-xs text-muted-foreground">Tampilkan di halaman utama</p>
                        </div>
                      </div>
                      <Switch checked={formData.isFeatured} onCheckedChange={(c) => setFormData({ ...formData, isFeatured: c })} />
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4 text-green-500" />
                        <div>
                          <Label className="cursor-pointer">Aktif</Label>
                          <p className="text-xs text-muted-foreground">Layanan dapat dipesan</p>
                        </div>
                      </div>
                      <Switch checked={formData.isActive} onCheckedChange={(c) => setFormData({ ...formData, isActive: c })} />
                    </div>
                  </div>

                  {/* Submit */}
                  <Button type="submit" className="w-full h-12 text-base" disabled={saving}>
                    {saving ? (
                      <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Menyimpan...</>
                    ) : (
                      <><Plus className="mr-2 h-5 w-5" />Tambah Layanan<ArrowRight className="ml-2 h-4 w-4" /></>
                    )}
                  </Button>
                </form>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Package className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Belum Ada Layanan Dipilih</h3>
                  <p className="text-muted-foreground text-sm">Pilih layanan dari daftar di sebelah kiri</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Calculator Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Kalkulator Harga</DialogTitle>
          </DialogHeader>
          {selectedService && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted text-center">
                  <p className="text-sm text-muted-foreground">Harga Modal</p>
                  <p className="text-xl font-bold">{formatCurrency(selectedService.price)}/1K</p>
                </div>
                <div className="p-4 rounded-lg bg-primary/10 text-center">
                  <p className="text-sm text-muted-foreground">Harga Jual</p>
                  <p className="text-xl font-bold">{formatCurrency(parseFloat(formData.rateJual) || 0)}/1K</p>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="font-semibold">Simulasi Profit:</p>
                {[1000, 5000, 10000, 50000, 100000].map(qty => {
                  const modal = (selectedService.price / 1000) * qty;
                  const jual = ((parseFloat(formData.rateJual) || 0) / 1000) * qty;
                  const untung = jual - modal;
                  return (
                    <div key={qty} className="flex justify-between items-center p-2 rounded bg-muted/50">
                      <span className="text-sm">{qty.toLocaleString()} order</span>
                      <span className={`font-semibold ${untung >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {formatCurrency(untung)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
