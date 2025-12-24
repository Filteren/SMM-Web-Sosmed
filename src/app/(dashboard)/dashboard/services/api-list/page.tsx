"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, RefreshCw, Search, Filter, Package, ChevronLeft, ChevronRight } from "lucide-react";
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

const ITEMS_PER_PAGE = 20;

export default function APIServicesListPage() {
  const [services, setServices] = useState<V1PediaService[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchServices();
  }, []);

  async function fetchServices() {
    setLoading(true);
    try {
      const res = await fetch("/api/v1pedia/services");
      if (res.ok) {
        const data = await res.json();
        setServices(data);
        toast.success(`Berhasil memuat ${data.length} layanan`);
      } else {
        toast.error("Gagal memuat layanan dari API");
      }
    } catch (error) {
      console.error("Error fetching services:", error);
      toast.error("Terjadi kesalahan saat memuat layanan");
    } finally {
      setLoading(false);
    }
  }

  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(services.map(s => s.category_name))];
    return uniqueCategories.sort();
  }, [services]);

  const filteredServices = useMemo(() => {
    return services.filter(service => {
      const matchesSearch = 
        service.service_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.category_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.id.toString().includes(searchQuery);
      
      const matchesCategory = selectedCategory === "all" || service.category_name === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [services, searchQuery, selectedCategory]);

  const paginatedServices = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredServices.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredServices, currentPage]);

  const totalPages = Math.ceil(filteredServices.length / ITEMS_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  function getPlatformColor(category: string): string {
    const lowerCategory = category.toLowerCase();
    if (lowerCategory.includes("instagram")) return "bg-pink-500";
    if (lowerCategory.includes("tiktok")) return "bg-black";
    if (lowerCategory.includes("facebook")) return "bg-blue-600";
    if (lowerCategory.includes("youtube")) return "bg-red-500";
    if (lowerCategory.includes("twitter") || lowerCategory.includes("x ")) return "bg-sky-500";
    if (lowerCategory.includes("telegram")) return "bg-blue-400";
    if (lowerCategory.includes("spotify")) return "bg-green-500";
    if (lowerCategory.includes("shopee")) return "bg-orange-500";
    if (lowerCategory.includes("tokopedia")) return "bg-green-600";
    return "bg-gray-500";
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Daftar Layanan API V1pedia</h1>
          <p className="text-muted-foreground">
            Lihat semua layanan yang tersedia dari API V1pedia
          </p>
        </div>
        <Button onClick={fetchServices} disabled={loading}>
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" />
          )}
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Layanan</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{services.length}</div>
            <p className="text-xs text-muted-foreground">layanan tersedia</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Kategori</CardTitle>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categories.length}</div>
            <p className="text-xs text-muted-foreground">kategori berbeda</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Hasil Filter</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredServices.length}</div>
            <p className="text-xs text-muted-foreground">layanan ditemukan</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter & Pencarian</CardTitle>
          <CardDescription>Cari layanan berdasarkan nama, kategori, atau ID</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari layanan (nama, kategori, atau ID)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full md:w-64">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Kategori</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Services Table */}
      <Card>
        <CardHeader>
          <CardTitle>Layanan</CardTitle>
          <CardDescription>
            Menampilkan {paginatedServices.length} dari {filteredServices.length} layanan
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">ID</TableHead>
                      <TableHead>Nama Layanan</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead className="text-right">Harga/1K</TableHead>
                      <TableHead className="text-center">Min</TableHead>
                      <TableHead className="text-center">Max</TableHead>
                      <TableHead className="text-center">Refill</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedServices.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                          Tidak ada layanan ditemukan
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedServices.map((service) => (
                        <TableRow key={service.id}>
                          <TableCell className="font-mono text-sm">{service.id}</TableCell>
                          <TableCell>
                            <div className="max-w-md">
                              <p className="font-medium truncate">{service.service_name}</p>
                              {service.description && (
                                <p className="text-xs text-muted-foreground truncate mt-1">
                                  {service.description}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={`${getPlatformColor(service.category_name)} text-white`}>
                              {service.category_name}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(service.price)}
                          </TableCell>
                          <TableCell className="text-center">{service.min.toLocaleString()}</TableCell>
                          <TableCell className="text-center">{service.max.toLocaleString()}</TableCell>
                          <TableCell className="text-center">
                            {service.refill ? (
                              <Badge variant="default" className="bg-green-500">Ya</Badge>
                            ) : (
                              <Badge variant="secondary">Tidak</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Halaman {currentPage} dari {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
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
  );
}
