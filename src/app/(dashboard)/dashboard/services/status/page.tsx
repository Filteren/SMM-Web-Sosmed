"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { 
  ArrowUpDown,
  Check,
  Copy,
  Edit,
  Eye,
  EyeOff,
  Loader2,
  MoreHorizontal,
  Package,
  Search,
  Shield,
  Star,
  Trash2,
  TrendingUp,
  X,
  Zap,
  Clock,
  RefreshCw,
  DollarSign,
  BarChart3,
} from "lucide-react";
import { formatCurrency } from "@/lib/helpers";
import { toast } from "sonner";
import Link from "next/link";

interface ServiceLabel {
  id: number;
  name: string;
  icon: string | null;
  color: string;
  bgColor: string;
  textColor: string;
  position: string;
  isActive: boolean;
}

interface ServiceTag {
  id: number;
  name: string;
  icon: string | null;
  color: string;
  bgColor: string;
  textColor: string;
  isActive: boolean;
}

interface Service {
  id: number;
  providerId: number;
  name: string;
  category: string;
  platform: string;
  rateAsli: string;
  rateJual: string;
  minOrder: number;
  maxOrder: number;
  description?: string;
  averageTime?: string;
  labels?: { label: ServiceLabel }[];
  tags?: { tag: ServiceTag }[];
  customNotes: string[] | null;
  isActive: boolean;
  isFeatured: boolean;
}

const PLATFORMS = ["INSTAGRAM", "TIKTOK", "FACEBOOK", "YOUTUBE", "TWITTER", "TELEGRAM", "SPOTIFY", "SHOPEE", "TOKOPEDIA", "OTHER"];

export default function ServiceStatusPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [allLabels, setAllLabels] = useState<ServiceLabel[]>([]);
  const [allTags, setAllTags] = useState<ServiceTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name-asc");
  
  // Selection for bulk actions
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);
  
  // Edit dialog
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    rateJual: "",
    description: "",
    averageTime: "",
    labelIds: [] as number[],
    tagIds: [] as number[],
    customNotes: "",
    minOrder: "",
    maxOrder: "",
    isFeatured: false,
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  
  // Delete dialog
  const [deletingService, setDeletingService] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);
  
  // Duplicate dialog
  const [duplicatingService, setDuplicatingService] = useState<Service | null>(null);
  const [duplicateForm, setDuplicateForm] = useState({ name: "", rateJual: "" });
  const [duplicating, setDuplicating] = useState(false);
  
  // Delete all dialog
  const [showDeleteAllDialog, setShowDeleteAllDialog] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [servicesRes, labelsRes, tagsRes] = await Promise.all([
        fetch("/api/services/all"),
        fetch("/api/labels"),
        fetch("/api/tags"),
      ]);
      
      if (servicesRes.ok) {
        setServices(await servicesRes.json());
      }
      if (labelsRes.ok) {
        setAllLabels((await labelsRes.json()).filter((l: ServiceLabel) => l.isActive));
      }
      if (tagsRes.ok) {
        setAllTags((await tagsRes.json()).filter((t: ServiceTag) => t.isActive));
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }

  // Filter and sort services
  const filteredServices = useMemo(() => {
    let result = [...services];

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(s =>
        s.name.toLowerCase().includes(searchLower) ||
        s.category.toLowerCase().includes(searchLower) ||
        s.providerId.toString().includes(search)
      );
    }

    // Platform filter
    if (platformFilter !== "all") {
      result = result.filter(s => s.platform === platformFilter);
    }

    // Status filter
    if (statusFilter === "active") {
      result = result.filter(s => s.isActive);
    } else if (statusFilter === "inactive") {
      result = result.filter(s => !s.isActive);
    } else if (statusFilter === "featured") {
      result = result.filter(s => s.isFeatured);
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "price-asc":
          return parseFloat(a.rateJual) - parseFloat(b.rateJual);
        case "price-desc":
          return parseFloat(b.rateJual) - parseFloat(a.rateJual);
        case "margin-asc":
          return (parseFloat(a.rateJual) / parseFloat(a.rateAsli)) - (parseFloat(b.rateJual) / parseFloat(b.rateAsli));
        case "margin-desc":
          return (parseFloat(b.rateJual) / parseFloat(b.rateAsli)) - (parseFloat(a.rateJual) / parseFloat(a.rateAsli));
        case "id-asc":
          return a.providerId - b.providerId;
        case "id-desc":
          return b.providerId - a.providerId;
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return result;
  }, [services, search, platformFilter, statusFilter, sortBy]);

  // Stats
  const stats = useMemo(() => {
    const activeServices = services.filter(s => s.isActive);
    
    // Total profit dari semua layanan aktif
    const totalProfit = activeServices.reduce((sum, s) => {
      const profit = parseFloat(s.rateJual) - parseFloat(s.rateAsli);
      return sum + profit;
    }, 0);
    
    // Rata-rata margin dari layanan aktif
    const avgMargin = activeServices.length > 0 
      ? activeServices.reduce((sum, s) => {
          const rateAsli = parseFloat(s.rateAsli);
          const rateJual = parseFloat(s.rateJual);
          return sum + (rateAsli > 0 ? ((rateJual / rateAsli - 1) * 100) : 0);
        }, 0) / activeServices.length 
      : 0;

    // Harga terendah dan tertinggi dari layanan aktif
    const sortedByPrice = [...activeServices].sort((a, b) => parseFloat(a.rateJual) - parseFloat(b.rateJual));
    const cheapest = sortedByPrice[0] || null;
    const mostExpensive = sortedByPrice[sortedByPrice.length - 1] || null;
    
    // Profit terendah dan tertinggi
    const sortedByProfit = [...activeServices].sort((a, b) => {
      const profitA = parseFloat(a.rateJual) - parseFloat(a.rateAsli);
      const profitB = parseFloat(b.rateJual) - parseFloat(b.rateAsli);
      return profitA - profitB;
    });
    const lowestProfit = sortedByProfit[0] || null;
    const highestProfit = sortedByProfit[sortedByProfit.length - 1] || null;
    
    return {
      total: services.length,
      active: activeServices.length,
      inactive: services.filter(s => !s.isActive).length,
      featured: services.filter(s => s.isFeatured).length,
      totalProfit,
      avgMargin,
      cheapest,
      mostExpensive,
      lowestProfit,
      highestProfit,
    };
  }, [services]);

  // Selection handlers
  function toggleSelectAll() {
    if (selectedIds.size === filteredServices.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredServices.map(s => s.id)));
    }
  }

  function toggleSelect(id: number) {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  }

  // Bulk actions
  async function bulkUpdateStatus(isActive: boolean) {
    if (selectedIds.size === 0) return;
    setBulkLoading(true);
    
    try {
      const promises = Array.from(selectedIds).map(id =>
        fetch(`/api/services/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive }),
        })
      );
      
      await Promise.all(promises);
      
      setServices(services.map(s => 
        selectedIds.has(s.id) ? { ...s, isActive } : s
      ));
      
      toast.success(`${selectedIds.size} layanan ${isActive ? "diaktifkan" : "dinonaktifkan"}`);
      setSelectedIds(new Set());
    } catch (error) {
      console.error("Bulk update error:", error);
      toast.error("Gagal mengubah status");
    } finally {
      setBulkLoading(false);
    }
  }

  async function bulkDelete() {
    if (selectedIds.size === 0) return;
    setBulkLoading(true);
    
    try {
      const promises = Array.from(selectedIds).map(id =>
        fetch(`/api/services/${id}`, { method: "DELETE" })
      );
      
      await Promise.all(promises);
      
      setServices(services.filter(s => !selectedIds.has(s.id)));
      toast.success(`${selectedIds.size} layanan dihapus`);
      setSelectedIds(new Set());
    } catch (error) {
      console.error("Bulk delete error:", error);
      toast.error("Gagal menghapus layanan");
    } finally {
      setBulkLoading(false);
    }
  }

  // Single service actions
  async function toggleActive(service: Service) {
    try {
      const res = await fetch(`/api/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !service.isActive }),
      });

      if (res.ok) {
        setServices(services.map(s => 
          s.id === service.id ? { ...s, isActive: !s.isActive } : s
        ));
        toast.success(service.isActive ? "Layanan dinonaktifkan" : "Layanan diaktifkan");
      } else {
        toast.error("Gagal mengubah status");
      }
    } catch (error) {
      console.error("Error toggling service:", error);
      toast.error("Terjadi kesalahan");
    }
  }

  async function toggleFeatured(service: Service) {
    try {
      const res = await fetch(`/api/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: !service.isFeatured }),
      });

      if (res.ok) {
        setServices(services.map(s => 
          s.id === service.id ? { ...s, isFeatured: !s.isFeatured } : s
        ));
        toast.success(service.isFeatured ? "Dihapus dari unggulan" : "Ditambahkan ke unggulan");
      } else {
        toast.error("Gagal mengubah status");
      }
    } catch (error) {
      console.error("Error toggling featured:", error);
      toast.error("Terjadi kesalahan");
    }
  }

  // Edit dialog
  function openEditDialog(service: Service) {
    setEditingService(service);
    setEditForm({
      name: service.name,
      rateJual: service.rateJual,
      description: service.description || "",
      averageTime: service.averageTime || "",
      labelIds: service.labels?.map(l => l.label.id) || [],
      tagIds: service.tags?.map(t => t.tag.id) || [],
      customNotes: (service.customNotes || []).join("\n"),
      minOrder: service.minOrder.toString(),
      maxOrder: service.maxOrder.toString(),
      isFeatured: service.isFeatured,
      isActive: service.isActive,
    });
  }

  function toggleLabelId(labelId: number) {
    setEditForm(prev => ({
      ...prev,
      labelIds: prev.labelIds.includes(labelId) 
        ? prev.labelIds.filter(l => l !== labelId) 
        : [...prev.labelIds, labelId]
    }));
  }

  function toggleTagId(tagId: number) {
    setEditForm(prev => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId) 
        ? prev.tagIds.filter(t => t !== tagId) 
        : [...prev.tagIds, tagId]
    }));
  }

  async function saveEdit() {
    if (!editingService) return;
    
    // Validasi
    if (!editForm.name.trim()) {
      toast.error("Nama layanan harus diisi");
      return;
    }
    if (!editForm.rateJual || isNaN(parseFloat(editForm.rateJual))) {
      toast.error("Harga jual harus diisi dengan benar");
      return;
    }
    if (!editForm.minOrder || isNaN(parseInt(editForm.minOrder)) || parseInt(editForm.minOrder) < 1) {
      toast.error("Min order harus diisi dengan benar");
      return;
    }
    if (!editForm.maxOrder || isNaN(parseInt(editForm.maxOrder)) || parseInt(editForm.maxOrder) < 1) {
      toast.error("Max order harus diisi dengan benar");
      return;
    }
    
    setSaving(true);

    try {
      const res = await fetch(`/api/services/${editingService.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editForm.name.trim(),
          rateJual: parseFloat(editForm.rateJual),
          description: editForm.description || "",
          averageTime: editForm.averageTime || "",
          labelIds: editForm.labelIds,
          tagIds: editForm.tagIds,
          customNotes: editForm.customNotes.split("\n").map(n => n.trim()).filter(Boolean),
          minOrder: parseInt(editForm.minOrder),
          maxOrder: parseInt(editForm.maxOrder),
          isFeatured: editForm.isFeatured,
          isActive: editForm.isActive,
        }),
      });

      if (res.ok) {
        setEditingService(null);
        toast.success("Layanan berhasil diperbarui");
        fetchData();
      } else {
        const errorData = await res.json();
        console.error("Error response:", errorData);
        toast.error(errorData.error || "Gagal menyimpan perubahan");
      }
    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  // Delete handler
  async function handleDelete() {
    if (!deletingService) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/services/${deletingService.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setServices(services.filter(s => s.id !== deletingService.id));
        toast.success("Layanan berhasil dihapus");
      } else {
        const data = await res.json();
        toast.error(data.error || "Gagal menghapus layanan");
      }
    } catch (error) {
      console.error("Error deleting:", error);
      toast.error("Terjadi kesalahan");
    } finally {
      setDeleting(false);
      setDeletingService(null);
    }
  }

  // Duplicate handler
  function openDuplicateDialog(service: Service) {
    setDuplicatingService(service);
    setDuplicateForm({
      name: service.name + " (Copy)",
      rateJual: service.rateJual,
    });
  }

  async function handleDuplicate() {
    if (!duplicatingService) return;
    setDuplicating(true);

    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: duplicatingService.providerId,
          name: duplicateForm.name,
          category: duplicatingService.category,
          platform: duplicatingService.platform,
          rateAsli: parseFloat(duplicatingService.rateAsli),
          rateJual: parseFloat(duplicateForm.rateJual),
          minOrder: duplicatingService.minOrder,
          maxOrder: duplicatingService.maxOrder,
          description: duplicatingService.description,
          tags: duplicatingService.tags,
          customNotes: duplicatingService.customNotes,
          isFeatured: false,
          isActive: true,
        }),
      });

      if (res.ok) {
        await fetchData();
        toast.success("Layanan berhasil diduplikasi");
      } else {
        const data = await res.json();
        toast.error(data.error || "Gagal menduplikasi layanan");
      }
    } catch (error) {
      console.error("Error duplicating:", error);
      toast.error("Terjadi kesalahan");
    } finally {
      setDuplicating(false);
      setDuplicatingService(null);
    }
  }

  // Delete all handler
  async function handleDeleteAll() {
    setDeletingAll(true);
    try {
      const res = await fetch("/api/services/all", { method: "DELETE" });
      const data = await res.json();
      
      if (res.ok) {
        setServices([]);
        setSelectedIds(new Set());
        toast.success(data.message || "Semua layanan berhasil dihapus");
      } else {
        toast.error(data.error || "Gagal menghapus layanan");
      }
    } catch (error) {
      console.error("Error deleting all:", error);
      toast.error("Terjadi kesalahan");
    } finally {
      setDeletingAll(false);
      setShowDeleteAllDialog(false);
    }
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
          <h1 className="text-2xl font-bold tracking-tight">Status Layanan</h1>
          <p className="text-muted-foreground">
            Kelola layanan yang sudah dibuat untuk storefront
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={fetchData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          {services.length > 0 && (
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={() => setShowDeleteAllDialog(true)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Hapus Semua
            </Button>
          )}
          <Button asChild>
            <Link href="/dashboard/services/create">Tambah Layanan</Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards - Row 1: Main Stats */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {/* Total Layanan */}
        <Card 
          className={`relative overflow-hidden cursor-pointer transition-all hover:shadow-lg ${statusFilter === "all" ? "ring-2 ring-primary" : ""}`}
          onClick={() => setStatusFilter("all")}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Layanan</p>
                <p className="text-3xl font-bold mt-1">{stats.total}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.active} aktif, {stats.inactive} nonaktif
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg">
                <Package className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Aktif */}
        <Card 
          className={`relative overflow-hidden cursor-pointer transition-all hover:shadow-lg ${statusFilter === "active" ? "ring-2 ring-green-500" : ""}`}
          onClick={() => setStatusFilter("active")}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Aktif</p>
                <p className="text-3xl font-bold mt-1 text-green-600">{stats.active}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.total > 0 ? ((stats.active / stats.total) * 100).toFixed(0) : 0}% dari total
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg">
                <Eye className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Nonaktif */}
        <Card 
          className={`relative overflow-hidden cursor-pointer transition-all hover:shadow-lg ${statusFilter === "inactive" ? "ring-2 ring-gray-500" : ""}`}
          onClick={() => setStatusFilter("inactive")}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-gray-500/10 to-slate-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Nonaktif</p>
                <p className="text-3xl font-bold mt-1 text-gray-500">{stats.inactive}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.total > 0 ? ((stats.inactive / stats.total) * 100).toFixed(0) : 0}% dari total
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-gray-500 to-slate-500 flex items-center justify-center shadow-lg">
                <EyeOff className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Unggulan */}
        <Card 
          className={`relative overflow-hidden cursor-pointer transition-all hover:shadow-lg ${statusFilter === "featured" ? "ring-2 ring-amber-500" : ""}`}
          onClick={() => setStatusFilter("featured")}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Unggulan</p>
                <p className="text-3xl font-bold mt-1 text-amber-500">{stats.featured}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Ditampilkan di home
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
                <Star className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats Cards - Row 2: Profit & Price Info */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {/* Total Profit */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-green-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Profit/1K</p>
                <p className="text-2xl font-bold mt-1 text-emerald-600">{formatCurrency(stats.totalProfit)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  dari {stats.active} layanan aktif
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center shadow-lg">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rata-rata Margin */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Rata-rata Margin</p>
                <p className="text-3xl font-bold mt-1 text-purple-600">{stats.avgMargin.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground mt-1">
                  dari layanan aktif
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profit Terendah */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Profit Terendah</p>
                <p className="text-2xl font-bold mt-1 text-orange-600">
                  {stats.lowestProfit ? formatCurrency(parseFloat(stats.lowestProfit.rateJual) - parseFloat(stats.lowestProfit.rateAsli)) : "-"}
                </p>
                <p className="text-xs text-muted-foreground mt-1 truncate max-w-[140px]" title={stats.lowestProfit?.name}>
                  {stats.lowestProfit?.name || "-"}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profit Tertinggi */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Profit Tertinggi</p>
                <p className="text-2xl font-bold mt-1 text-cyan-600">
                  {stats.highestProfit ? formatCurrency(parseFloat(stats.highestProfit.rateJual) - parseFloat(stats.highestProfit.rateAsli)) : "-"}
                </p>
                <p className="text-xs text-muted-foreground mt-1 truncate max-w-[140px]" title={stats.highestProfit?.name}>
                  {stats.highestProfit?.name || "-"}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg">
                <Zap className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Daftar Layanan</CardTitle>
                <CardDescription>
                  {filteredServices.length} layanan ditampilkan
                  {selectedIds.size > 0 && ` • ${selectedIds.size} dipilih`}
                </CardDescription>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari nama, kategori, atau ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8"
                />
                {search && (
                  <Button variant="ghost" size="sm" className="absolute right-1 top-1 h-7 w-7 p-0" onClick={() => setSearch("")}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <Select value={platformFilter} onValueChange={setPlatformFilter}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Platform" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Platform</SelectItem>
                  {PLATFORMS.map(p => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="inactive">Nonaktif</SelectItem>
                  <SelectItem value="featured">Unggulan</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <ArrowUpDown className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name-asc">Nama (A-Z)</SelectItem>
                  <SelectItem value="name-desc">Nama (Z-A)</SelectItem>
                  <SelectItem value="price-asc">Harga (Low)</SelectItem>
                  <SelectItem value="price-desc">Harga (High)</SelectItem>
                  <SelectItem value="margin-asc">Margin (Low)</SelectItem>
                  <SelectItem value="margin-desc">Margin (High)</SelectItem>
                  <SelectItem value="id-asc">ID (Asc)</SelectItem>
                  <SelectItem value="id-desc">ID (Desc)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Bulk Actions */}
            {selectedIds.size > 0 && (
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                <span className="text-sm font-medium">{selectedIds.size} dipilih</span>
                <Separator orientation="vertical" className="h-4" />
                <Button variant="outline" size="sm" onClick={() => bulkUpdateStatus(true)} disabled={bulkLoading}>
                  <Eye className="h-4 w-4 mr-1" />
                  Aktifkan
                </Button>
                <Button variant="outline" size="sm" onClick={() => bulkUpdateStatus(false)} disabled={bulkLoading}>
                  <EyeOff className="h-4 w-4 mr-1" />
                  Nonaktifkan
                </Button>
                <Button variant="destructive" size="sm" onClick={bulkDelete} disabled={bulkLoading}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Hapus
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
                  Batal
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {filteredServices.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground font-medium">
                {services.length === 0 
                  ? "Belum ada layanan. Tambah layanan terlebih dahulu."
                  : "Tidak ada layanan yang cocok dengan filter"}
              </p>
              {services.length === 0 && (
                <Button className="mt-4" asChild>
                  <Link href="/dashboard/services/create">Tambah Layanan</Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]">
                      <Checkbox
                        checked={selectedIds.size === filteredServices.length && filteredServices.length > 0}
                        onCheckedChange={toggleSelectAll}
                      />
                    </TableHead>
                    <TableHead className="w-[70px]">ID</TableHead>
                    <TableHead>Nama Layanan</TableHead>
                    <TableHead>Platform</TableHead>
                    <TableHead>Harga Modal</TableHead>
                    <TableHead>Harga Jual</TableHead>
                    <TableHead>Margin</TableHead>
                    <TableHead>Aktif</TableHead>
                    <TableHead>Unggulan</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredServices.map((service) => {
                    const rateAsli = parseFloat(service.rateAsli);
                    const rateJual = parseFloat(service.rateJual);
                    const margin = rateAsli > 0 ? ((rateJual / rateAsli - 1) * 100).toFixed(1) : "0";
                    const profit = rateJual - rateAsli;

                    return (
                      <TableRow key={service.id} className={selectedIds.has(service.id) ? "bg-accent/50" : ""}>
                        <TableCell>
                          <Checkbox
                            checked={selectedIds.has(service.id)}
                            onCheckedChange={() => toggleSelect(service.id)}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-xs">{service.providerId}</TableCell>
                        <TableCell>
                          <div className="max-w-[280px]">
                            <p className="truncate font-medium text-sm">{service.name}</p>
                            <div className="flex items-center gap-1 mt-1 flex-wrap">
                              <span className="text-xs text-muted-foreground truncate max-w-[150px]">{service.category}</span>
                              {(service.labels || []).slice(0, 2).map(({ label }) => (
                                <Badge 
                                  key={label.id}
                                  variant="secondary" 
                                  className="text-[10px] px-1 py-0"
                                  style={{ backgroundColor: label.bgColor, color: label.color }}
                                >
                                  {label.name}
                                </Badge>
                              ))}
                              {(service.tags || []).slice(0, 2).map(({ tag }) => (
                                <Badge 
                                  key={tag.id} 
                                  variant="secondary" 
                                  className="text-[10px] px-1 py-0"
                                  style={{ backgroundColor: tag.bgColor, color: tag.color }}
                                >
                                  {tag.name}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">{service.platform}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">{formatCurrency(rateAsli)}</TableCell>
                        <TableCell className="text-sm font-medium">{formatCurrency(rateJual)}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className={`font-medium ${parseFloat(margin) > 0 ? "text-green-600" : "text-red-600"}`}>
                              {margin}%
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatCurrency(profit)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Switch 
                            checked={service.isActive} 
                            onCheckedChange={() => toggleActive(service)}
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleFeatured(service)}
                            className={service.isFeatured ? "text-amber-500" : "text-gray-400"}
                          >
                            <Star className={`h-4 w-4 ${service.isFeatured ? "fill-current" : ""}`} />
                          </Button>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEditDialog(service)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openDuplicateDialog(service)}>
                                <Copy className="h-4 w-4 mr-2" />
                                Duplikat
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => setDeletingService(service)}
                                className="text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Hapus
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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

      {/* Edit Dialog */}
      <Dialog open={!!editingService} onOpenChange={() => setEditingService(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] p-0 gap-0 overflow-hidden">
          <DialogHeader className="px-6 py-4 border-b bg-muted/30">
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-primary" />
              Edit Layanan
            </DialogTitle>
            <DialogDescription>
              ID Provider: <span className="font-mono font-medium">{editingService?.providerId}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-y-auto max-h-[calc(85vh-140px)] px-6 py-4">
            <div className="space-y-6">
              {/* Section: Informasi Dasar */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Informasi Dasar</h4>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label>Nama Layanan</Label>
                    <Input
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      placeholder="Nama yang ditampilkan di website"
                    />
                  </div>
                </div>
              </div>

              {/* Section: Harga */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Pengaturan Harga</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground">Harga Modal /1K</Label>
                    <Input
                      value={editingService ? formatCurrency(parseFloat(editingService.rateAsli)) : ""}
                      disabled
                      className="bg-muted font-medium"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Harga Jual /1K</Label>
                    <Input
                      type="number"
                      value={editForm.rateJual}
                      onChange={(e) => setEditForm({ ...editForm, rateJual: e.target.value })}
                      className="font-medium"
                    />
                  </div>
                </div>
                {editingService && editForm.rateJual && (
                  <div className={`p-3 rounded-lg flex items-center justify-between ${
                    parseFloat(editForm.rateJual) >= parseFloat(editingService.rateAsli) 
                      ? "bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900" 
                      : "bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900"
                  }`}>
                    <span className="text-sm font-medium">Profit per 1000:</span>
                    <span className={`font-bold ${
                      parseFloat(editForm.rateJual) >= parseFloat(editingService.rateAsli) 
                        ? "text-green-600" 
                        : "text-red-600"
                    }`}>
                      {formatCurrency(parseFloat(editForm.rateJual) - parseFloat(editingService.rateAsli))}
                      <span className="text-xs font-normal ml-1">
                        ({((parseFloat(editForm.rateJual) / parseFloat(editingService.rateAsli) - 1) * 100).toFixed(1)}%)
                      </span>
                    </span>
                  </div>
                )}
              </div>

              {/* Section: Kuantitas & Waktu */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Kuantitas & Waktu</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label>Min Order</Label>
                    <Input
                      type="number"
                      value={editForm.minOrder}
                      onChange={(e) => setEditForm({ ...editForm, minOrder: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Max Order</Label>
                    <Input
                      type="number"
                      value={editForm.maxOrder}
                      onChange={(e) => setEditForm({ ...editForm, maxOrder: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-blue-500" />
                      Estimasi
                    </Label>
                    <Input
                      value={editForm.averageTime}
                      onChange={(e) => setEditForm({ ...editForm, averageTime: e.target.value })}
                      placeholder="1-2 jam"
                    />
                  </div>
                </div>
              </div>

              {/* Section: Deskripsi & Catatan */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Deskripsi & Catatan</h4>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label>Deskripsi Layanan</Label>
                    <Textarea
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      placeholder="Deskripsi layanan..."
                      rows={2}
                      className="resize-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Catatan Pemesanan <span className="text-xs text-muted-foreground font-normal">(1 per baris)</span></Label>
                    <Textarea
                      value={editForm.customNotes}
                      onChange={(e) => setEditForm({ ...editForm, customNotes: e.target.value })}
                      placeholder={"Akun harus public\nUsername tanpa @"}
                      rows={2}
                      className="resize-none text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Section: Label */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Label</h4>
                <p className="text-xs text-muted-foreground -mt-2">Label ditampilkan sebagai badge di pojok card (bisa pilih banyak)</p>
                <div className="flex flex-wrap gap-2">
                  {allLabels.map(label => {
                    const isSelected = editForm.labelIds.includes(label.id);
                    return (
                      <Badge
                        key={label.id}
                        variant="outline"
                        className={`cursor-pointer transition-all text-xs py-1 px-2.5 ${isSelected ? "ring-2 ring-primary ring-offset-1" : ""}`}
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

              {/* Section: Tags */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Tags</h4>
                <p className="text-xs text-muted-foreground -mt-2">Tags ditampilkan di dalam card layanan</p>
                <div className="flex flex-wrap gap-2">
                  {allTags.map(tag => {
                    const isSelected = editForm.tagIds.includes(tag.id);
                    return (
                      <Badge
                        key={tag.id}
                        variant="outline"
                        className={`cursor-pointer transition-all text-xs py-1 px-2.5 ${isSelected ? "ring-2 ring-primary ring-offset-1" : ""}`}
                        style={{ 
                          backgroundColor: isSelected ? tag.bgColor : undefined,
                          color: isSelected ? tag.color : undefined,
                          borderColor: tag.color,
                        }}
                        onClick={() => toggleTagId(tag.id)}
                      >
                        {tag.name}
                        {isSelected && <X className="h-3 w-3 ml-1.5" />}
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

              {/* Section: Status */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Status</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div 
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                      editForm.isFeatured 
                        ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800" 
                        : "bg-muted/30 hover:bg-muted/50"
                    }`}
                    onClick={() => setEditForm({ ...editForm, isFeatured: !editForm.isFeatured })}
                  >
                    <div className="flex items-center gap-2">
                      <Star className={`h-4 w-4 ${editForm.isFeatured ? "text-amber-500 fill-amber-500" : "text-muted-foreground"}`} />
                      <span className="text-sm font-medium">Unggulan</span>
                    </div>
                    <Switch 
                      checked={editForm.isFeatured} 
                      onCheckedChange={(c) => setEditForm({ ...editForm, isFeatured: c })} 
                    />
                  </div>
                  <div 
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                      editForm.isActive 
                        ? "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800" 
                        : "bg-muted/30 hover:bg-muted/50"
                    }`}
                    onClick={() => setEditForm({ ...editForm, isActive: !editForm.isActive })}
                  >
                    <div className="flex items-center gap-2">
                      <Eye className={`h-4 w-4 ${editForm.isActive ? "text-green-500" : "text-muted-foreground"}`} />
                      <span className="text-sm font-medium">Aktif</span>
                    </div>
                    <Switch 
                      checked={editForm.isActive} 
                      onCheckedChange={(c) => setEditForm({ ...editForm, isActive: c })} 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="px-6 py-4 border-t bg-muted/30">
            <Button variant="outline" onClick={() => setEditingService(null)}>
              Batal
            </Button>
            <Button onClick={saveEdit} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
              Simpan Perubahan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingService} onOpenChange={() => setDeletingService(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Layanan?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda akan menghapus layanan &quot;{deletingService?.name}&quot;. 
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Duplicate Dialog */}
      <Dialog open={!!duplicatingService} onOpenChange={() => setDuplicatingService(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Duplikat Layanan</DialogTitle>
            <DialogDescription>
              Buat salinan layanan dengan nama dan harga berbeda
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nama Layanan Baru</Label>
              <Input
                value={duplicateForm.name}
                onChange={(e) => setDuplicateForm({ ...duplicateForm, name: e.target.value })}
                placeholder="Nama layanan"
              />
            </div>

            <div className="space-y-2">
              <Label>Harga Jual (per 1000)</Label>
              <Input
                type="number"
                value={duplicateForm.rateJual}
                onChange={(e) => setDuplicateForm({ ...duplicateForm, rateJual: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Harga modal: {duplicatingService && formatCurrency(parseFloat(duplicatingService.rateAsli))}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDuplicatingService(null)}>
              Batal
            </Button>
            <Button onClick={handleDuplicate} disabled={duplicating}>
              {duplicating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
              Duplikat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete All Confirmation Dialog */}
      <AlertDialog open={showDeleteAllDialog} onOpenChange={setShowDeleteAllDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Semua Layanan?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda akan menghapus <strong>{services.length} layanan</strong> dari database. 
              Layanan yang memiliki order tidak akan dihapus.
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteAll} 
              disabled={deletingAll}
              className="bg-red-600 hover:bg-red-700"
            >
              {deletingAll ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
              Hapus Semua
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
