import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get("days") || "30");

    const now = new Date();
    
    // Get today's start (midnight) in local timezone
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    
    // Get yesterday's start
    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    
    // Calculate start date based on days parameter
    // days = 0 means "today only"
    // days = 7 means "last 7 days"
    // days = 30 means "last 30 days"
    // days = 90 means "last 90 days"
    const startDate = new Date();
    if (days === 0) {
      // Today only - start from midnight today
      startDate.setHours(0, 0, 0, 0);
    } else {
      // Go back X days from today
      startDate.setDate(startDate.getDate() - days);
      startDate.setHours(0, 0, 0, 0);
    }

    // Fetch all stats in parallel
    const [
      totalOrders,
      completedOrders,
      failedOrders,
      processingOrders,
      pendingOrders,
      unpaidOrders,
      totalRevenue,
      totalProfit,
      todayOrders,
      todayRevenue,
      todayProfit,
      yesterdayOrders,
      yesterdayRevenue,
      totalServices,
      activeServices,
      recentOrders,
      ordersByService,
      ordersByPlatform,
      dailyOrders,
      serviceTrafficStats,
    ] = await Promise.all([
      // Total orders in period
      prisma.order.count({
        where: { createdAt: { gte: startDate } },
      }),
      // Completed orders
      prisma.order.count({
        where: { createdAt: { gte: startDate }, status: "COMPLETED" },
      }),
      // Failed orders
      prisma.order.count({
        where: { createdAt: { gte: startDate }, status: { in: ["ERROR", "CANCELLED"] } },
      }),
      // Processing orders
      prisma.order.count({
        where: { createdAt: { gte: startDate }, status: { in: ["PROCESSING", "IN_PROGRESS"] } },
      }),
      // Pending orders
      prisma.order.count({
        where: { createdAt: { gte: startDate }, status: "PENDING", paymentStatus: "PAID" },
      }),
      // Unpaid orders
      prisma.order.count({
        where: { createdAt: { gte: startDate }, paymentStatus: "UNPAID" },
      }),
      // Total revenue (PAID orders)
      prisma.order.aggregate({
        where: { createdAt: { gte: startDate }, paymentStatus: "PAID" },
        _sum: { priceSell: true },
      }),
      // Total profit (COMPLETED orders)
      prisma.order.aggregate({
        where: { createdAt: { gte: startDate }, status: "COMPLETED" },
        _sum: { profit: true },
      }),
      // Today orders
      prisma.order.count({
        where: { createdAt: { gte: todayStart } },
      }),
      // Today revenue
      prisma.order.aggregate({
        where: { createdAt: { gte: todayStart }, paymentStatus: "PAID" },
        _sum: { priceSell: true },
      }),
      // Today profit
      prisma.order.aggregate({
        where: { createdAt: { gte: todayStart }, status: "COMPLETED" },
        _sum: { profit: true },
      }),
      // Yesterday orders
      prisma.order.count({
        where: { 
          createdAt: { 
            gte: yesterdayStart,
            lt: todayStart,
          } 
        },
      }),
      // Yesterday revenue
      prisma.order.aggregate({
        where: { 
          createdAt: { 
            gte: yesterdayStart,
            lt: todayStart,
          },
          paymentStatus: "PAID",
        },
        _sum: { priceSell: true },
      }),
      // Total services
      prisma.service.count(),
      // Active services
      prisma.service.count({ where: { isActive: true } }),
      // Recent orders
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          service: {
            select: { name: true, platform: true },
          },
          user: {
            select: { name: true, phone: true },
          },
        },
      }),
      // Orders grouped by service (for top services)
      prisma.order.groupBy({
        by: ["serviceId"],
        where: { createdAt: { gte: startDate }, paymentStatus: "PAID" },
        _count: { id: true },
        _sum: { priceSell: true },
        orderBy: { _count: { id: "desc" } },
        take: 5,
      }),
      // Orders grouped by platform
      prisma.$queryRaw`
        SELECT s.platform, COUNT(o.id) as count
        FROM orders o
        JOIN services s ON o."serviceId" = s.id
        WHERE o."createdAt" >= ${startDate}
        GROUP BY s.platform
        ORDER BY count DESC
      ` as Promise<{ platform: string; count: bigint }[]>,
      // Daily orders for chart
      prisma.$queryRaw`
        SELECT 
          DATE(o."createdAt") as date,
          COUNT(o.id) as orders,
          COALESCE(SUM(CASE WHEN o."paymentStatus" = 'PAID' THEN o."priceSell" ELSE 0 END), 0) as revenue,
          COALESCE(SUM(CASE WHEN o.status = 'COMPLETED' THEN o.profit ELSE 0 END), 0) as profit
        FROM orders o
        WHERE o."createdAt" >= ${startDate}
        GROUP BY DATE(o."createdAt")
        ORDER BY date ASC
      ` as Promise<{ date: Date; orders: bigint; revenue: number; profit: number }[]>,
      // Service traffic stats
      prisma.service.findMany({
        where: { isActive: true },
        select: { trafficStats: true },
      }),
    ]);

    // Get service details for top services
    const topServiceIds = ordersByService.map(o => o.serviceId);
    const topServicesDetails = await prisma.service.findMany({
      where: { id: { in: topServiceIds } },
      select: { id: true, name: true, platform: true },
    });

    const topServices = ordersByService.map(o => {
      const service = topServicesDetails.find(s => s.id === o.serviceId);
      return {
        id: o.serviceId,
        name: service?.name || "Unknown",
        platform: service?.platform || "OTHER",
        orderCount: o._count.id,
        revenue: o._sum.priceSell?.toNumber() || 0,
      };
    });

    // Calculate platform stats with percentages
    const totalPlatformOrders = ordersByPlatform.reduce((sum, p) => sum + Number(p.count), 0);
    const platformStats = ordersByPlatform.map(p => ({
      platform: p.platform,
      count: Number(p.count),
      percentage: totalPlatformOrders > 0 
        ? Math.round((Number(p.count) / totalPlatformOrders) * 100) 
        : 0,
    }));

    // Format daily stats for chart
    const dailyStats = dailyOrders.map(d => ({
      date: new Date(d.date).toLocaleDateString("id-ID", { day: "2-digit", month: "short" }),
      orders: Number(d.orders),
      revenue: Number(d.revenue),
      profit: Number(d.profit),
    }));

    // Calculate total views and clicks from traffic stats
    let totalViews = 0;
    let totalClicks = 0;
    serviceTrafficStats.forEach(s => {
      if (s.trafficStats && typeof s.trafficStats === "object") {
        const stats = s.trafficStats as { views?: number; clicks?: number };
        totalViews += stats.views || 0;
        totalClicks += stats.clicks || 0;
      }
    });

    // Format recent orders
    const formattedRecentOrders = recentOrders.map(order => ({
      id: order.id,
      buyerName: order.buyerName,
      target: order.target,
      quantity: order.quantity,
      priceSell: order.priceSell.toString(),
      profit: order.profit.toString(),
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt.toISOString(),
      service: order.service,
      user: order.user,
    }));

    return NextResponse.json({
      totalOrders,
      completedOrders,
      failedOrders,
      processingOrders,
      pendingOrders,
      unpaidOrders,
      totalRevenue: totalRevenue._sum.priceSell?.toNumber() || 0,
      totalProfit: totalProfit._sum.profit?.toNumber() || 0,
      todayOrders,
      todayRevenue: todayRevenue._sum.priceSell?.toNumber() || 0,
      todayProfit: todayProfit._sum.profit?.toNumber() || 0,
      yesterdayOrders,
      yesterdayRevenue: yesterdayRevenue._sum.priceSell?.toNumber() || 0,
      totalServices,
      activeServices,
      totalViews,
      totalClicks,
      recentOrders: formattedRecentOrders,
      topServices,
      platformStats,
      dailyStats,
      recentActivities: [], // TODO: Implement activity log
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
