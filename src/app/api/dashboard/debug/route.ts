import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // Get today's start (midnight) in local timezone
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    // Get all orders created today
    const todayOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: todayStart },
      },
      select: {
        id: true,
        status: true,
        paymentStatus: true,
        priceSell: true,
        profit: true,
        createdAt: true,
        providerOrderId: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate totals
    const totalOrders = todayOrders.length;
    const paidOrders = todayOrders.filter(o => o.paymentStatus === "PAID");
    const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.priceSell), 0);
    const completedOrders = todayOrders.filter(o => o.status === "COMPLETED");
    const totalProfit = completedOrders.reduce((sum, o) => sum + Number(o.profit), 0);

    // Get all orders (for comparison)
    const allOrders = await prisma.order.findMany({
      select: {
        id: true,
        status: true,
        paymentStatus: true,
        priceSell: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json({
      debug: {
        serverTime: new Date().toISOString(),
        todayStart: todayStart.toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      todayStats: {
        totalOrders,
        paidOrdersCount: paidOrders.length,
        totalRevenue,
        completedOrdersCount: completedOrders.length,
        totalProfit,
      },
      todayOrders: todayOrders.map(o => ({
        id: o.id,
        status: o.status,
        paymentStatus: o.paymentStatus,
        priceSell: Number(o.priceSell),
        createdAt: o.createdAt.toISOString(),
        providerOrderId: o.providerOrderId,
      })),
      allRecentOrders: allOrders.map(o => ({
        id: o.id,
        status: o.status,
        paymentStatus: o.paymentStatus,
        priceSell: Number(o.priceSell),
        createdAt: o.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Debug error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
