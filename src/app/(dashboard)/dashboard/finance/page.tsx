import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import prisma from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/helpers";
import Link from "next/link";

async function getFinanceStats() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    totalRevenue,
    totalProfit,
    totalApiExpense,
    recentTransactions,
    latestBalance,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: {
        paymentStatus: "PAID",
        createdAt: { gte: thirtyDaysAgo },
      },
      _sum: { priceSell: true },
    }),
    prisma.order.aggregate({
      where: {
        paymentStatus: "PAID",
        createdAt: { gte: thirtyDaysAgo },
      },
      _sum: { profit: true },
    }),
    prisma.transaction.aggregate({
      where: {
        type: "API_EXPENSE",
        status: "SUCCESS",
        createdAt: { gte: thirtyDaysAgo },
      },
      _sum: { amount: true },
    }),
    prisma.transaction.findMany({
      where: {
        type: { in: ["ORDER_PAYMENT", "API_EXPENSE"] },
      },
      include: { user: true, order: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.apiBalanceLog.findFirst({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    totalRevenue: totalRevenue._sum.priceSell?.toNumber() || 0,
    totalProfit: totalProfit._sum.profit?.toNumber() || 0,
    totalApiExpense: totalApiExpense._sum.amount?.toNumber() || 0,
    recentTransactions,
    apiBalance: latestBalance?.balance?.toNumber() || 0,
  };
}

export default async function FinancePage() {
  const stats = await getFinanceStats();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Keuangan</h1>
          <p className="text-muted-foreground">
            Overview keuangan dan transaksi
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/dashboard/finance/reports">
            Lihat Laporan Lengkap
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Saldo API v1pedia"
          value={formatCurrency(stats.apiBalance)}
          description="Saldo tersisa"
          iconName="Wallet"
          iconClassName="bg-orange-100 text-orange-600"
        />
        <StatsCard
          title="Total Omset"
          value={formatCurrency(stats.totalRevenue)}
          description="30 hari terakhir"
          iconName="DollarSign"
          iconClassName="bg-blue-100 text-blue-600"
        />
        <StatsCard
          title="Total Profit"
          value={formatCurrency(stats.totalProfit)}
          description="Keuntungan bersih"
          iconName="TrendingUp"
          trend={{ value: 12.5, isPositive: true }}
          iconClassName="bg-green-100 text-green-600"
        />
        <StatsCard
          title="Pengeluaran API"
          value={formatCurrency(stats.totalApiExpense)}
          description="Modal ke v1pedia"
          iconName="ArrowDownRight"
          iconClassName="bg-red-100 text-red-600"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Transaksi Terbaru</CardTitle>
                <CardDescription>10 transaksi terakhir</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/finance/transactions">Lihat Semua</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {stats.recentTransactions.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">
                Belum ada transaksi
              </p>
            ) : (
              <div className="space-y-3">
                {stats.recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between border-b pb-3 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-full ${
                          tx.type === "ORDER_PAYMENT"
                            ? "bg-green-100"
                            : "bg-red-100"
                        }`}
                      >
                        {tx.type === "ORDER_PAYMENT" ? (
                          <ArrowUpRight className="h-4 w-4 text-green-600" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {tx.type === "ORDER_PAYMENT" ? "Pembayaran" : "API Expense"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {tx.orderId || tx.id.substring(0, 12)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-medium ${
                          tx.type === "ORDER_PAYMENT" ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {tx.type === "ORDER_PAYMENT" ? "+" : "-"}
                        {formatCurrency(Number(tx.amount))}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(tx.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Bulanan</CardTitle>
            <CardDescription>Performa keuangan bulan ini</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b">
                <span className="text-muted-foreground">Total Pendapatan</span>
                <span className="font-medium text-green-600">
                  +{formatCurrency(stats.totalRevenue)}
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-b">
                <span className="text-muted-foreground">Total Pengeluaran</span>
                <span className="font-medium text-red-600">
                  -{formatCurrency(stats.totalApiExpense)}
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-b">
                <span className="text-muted-foreground">Profit Bersih</span>
                <span className="font-bold text-lg text-blue-600">
                  {formatCurrency(stats.totalProfit)}
                </span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-muted-foreground">Margin Rata-rata</span>
                <span className="font-medium">
                  {stats.totalRevenue > 0
                    ? ((stats.totalProfit / stats.totalRevenue) * 100).toFixed(1)
                    : 0}
                  %
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
