"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Loader2, RefreshCw, Wallet, Database, ArrowUpDown } from "lucide-react";
import { formatCurrency } from "@/lib/helpers";
import { toast } from "sonner";

interface SyncResult {
  success: boolean;
  message: string;
  stats?: {
    total: number;
    created: number;
    updated: number;
    skipped: number;
  };
}

export default function SyncAPIPage() {
  const [syncing, setSyncing] = useState(false);
  const [checkingBalance, setCheckingBalance] = useState(false);
  const [balance, setBalance] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);

  useEffect(() => {
    checkBalance();
  }, []);

  async function checkBalance() {
    setCheckingBalance(true);
    try {
      const res = await fetch("/api/v1pedia/balance");
      if (res.ok) {
        const data = await res.json();
        if (data.error) {
          toast.error("Gagal cek saldo: " + data.error);
        } else {
          setBalance(data.balance);
          toast.success("Saldo berhasil diperbarui");
        }
      } else {
        toast.error("Gagal menghubungi API v1pedia");
      }
    } catch (error) {
      console.error("Error checking balance:", error);
      toast.error("Terjadi kesalahan saat cek saldo");
    } finally {
      setCheckingBalance(false);
    }
  }

  async function syncServices() {
    setSyncing(true);
    setSyncResult(null);

    try {
      const res = await fetch("/api/v1pedia/sync", { method: "POST" });
      const data = await res.json();

      if (res.ok && data.success) {
        setSyncResult(data);
        setLastSync(new Date());
        toast.success(data.message);
      } else {
        toast.error(data.error || "Sync gagal");
        setSyncResult({
          success: false,
          message: data.error || "Sync gagal",
        });
      }
    } catch (error) {
      console.error("Error syncing:", error);
      toast.error("Terjadi kesalahan saat sync");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Sync API v1pedia</h1>
        <p className="text-muted-foreground">
          Sinkronisasi layanan dari API v1pedia ke database lokal
        </p>
      </div>

      {/* Balance & Status Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">Saldo API v1pedia</CardTitle>
              <CardDescription>Saldo akun untuk order layanan</CardDescription>
            </div>
            <div className="p-2 rounded-lg bg-orange-100">
              <Wallet className="h-5 w-5 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold">
                  {balance ? formatCurrency(parseFloat(balance)) : "---"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Saldo tersisa untuk order
                </p>
              </div>
              <Button variant="outline" onClick={checkBalance} disabled={checkingBalance}>
                {checkingBalance ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>
            </div>
            {balance && parseFloat(balance) < 50000 && (
              <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Saldo Rendah</p>
                  <p className="text-xs text-yellow-700 dark:text-yellow-300">
                    Segera top up saldo di v1pedia.com untuk menghindari gangguan layanan
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">Status Sinkronisasi</CardTitle>
              <CardDescription>Hasil sync terakhir</CardDescription>
            </div>
            <div className="p-2 rounded-lg bg-blue-100">
              <Database className="h-5 w-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Terakhir Sync</p>
                <p className="text-lg font-medium">
                  {lastSync ? lastSync.toLocaleString("id-ID") : "Belum pernah sync"}
                </p>
              </div>
              {syncResult && syncResult.stats && (
                <div className="flex flex-wrap gap-2">
                  <Badge variant="default" className="bg-green-500">
                    +{syncResult.stats.created} baru
                  </Badge>
                  <Badge variant="secondary">
                    {syncResult.stats.updated} diupdate
                  </Badge>
                  {syncResult.stats.skipped > 0 && (
                    <Badge variant="outline">
                      {syncResult.stats.skipped} dilewati
                    </Badge>
                  )}
                </div>
              )}
              {syncResult && !syncResult.success && (
                <p className="text-sm text-red-600">{syncResult.message}</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sync Action Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUpDown className="h-5 w-5" />
            Sinkronisasi Layanan
          </CardTitle>
          <CardDescription>
            Tarik semua layanan dari API v1pedia dan simpan ke database lokal
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg space-y-2">
              <p className="text-sm">
                <strong>Proses sync akan:</strong>
              </p>
              <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                <li>Mengambil semua layanan dari v1pedia API</li>
                <li>Menambahkan layanan baru yang belum ada di database</li>
                <li>Memperbarui harga modal (rate asli) untuk layanan yang sudah ada</li>
                <li>Layanan baru akan default non-aktif, perlu diaktifkan manual</li>
                <li>Harga jual default = harga modal + 30% markup</li>
              </ul>
            </div>

            <Button 
              onClick={syncServices} 
              disabled={syncing} 
              className="w-full"
              size="lg"
            >
              {syncing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Sedang Sinkronisasi...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-5 w-5" />
                  Sync Layanan Sekarang
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Guide Card */}
      <Card>
        <CardHeader>
          <CardTitle>Panduan Penggunaan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">1. Sync Layanan</p>
                <p className="text-sm text-muted-foreground">
                  Klik tombol sync untuk mengambil layanan dari v1pedia. Jalankan 
                  secara berkala untuk mendapatkan layanan baru.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">2. Atur Harga Jual</p>
                <p className="text-sm text-muted-foreground">
                  Setelah sync, buka menu &quot;Status Layanan&quot; untuk mengatur harga 
                  jual dan markup sesuai keinginan.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">3. Aktifkan Layanan</p>
                <p className="text-sm text-muted-foreground">
                  Toggle aktif layanan yang ingin ditampilkan di website. Layanan 
                  non-aktif tidak akan muncul di storefront.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">4. Pantau Saldo</p>
                <p className="text-sm text-muted-foreground">
                  Pastikan saldo API cukup. Jika saldo habis, order tidak akan 
                  bisa diproses ke v1pedia.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
