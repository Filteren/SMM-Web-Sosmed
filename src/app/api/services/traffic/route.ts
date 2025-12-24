import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const services = await prisma.service.findMany({
      select: {
        id: true,
        providerId: true,
        name: true,
        category: true,
        platform: true,
        rateJual: true,
        rateAsli: true,
        minOrder: true,
        maxOrder: true,
        isActive: true,
        isFeatured: true,
        showStats: true,
        trafficStats: true,
        createdAt: true,
        orders: {
          select: {
            id: true,
            status: true,
            quantity: true,
            priceSell: true,
            profit: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            orders: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedServices = services.map(service => ({
      ...service,
      rateJual: service.rateJual.toString(),
      rateAsli: service.rateAsli.toString(),
      orders: service.orders.map(order => ({
        ...order,
        priceSell: order.priceSell.toString(),
        profit: order.profit.toString(),
      })),
    }));

    return NextResponse.json(formattedServices);
  } catch (error) {
    console.error("Error fetching traffic data:", error);
    return NextResponse.json(
      { error: "Failed to fetch traffic data" },
      { status: 500 }
    );
  }
}

// Update showStats for a service
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { serviceId, showStats } = body;

    if (typeof serviceId !== "number" || typeof showStats !== "boolean") {
      return NextResponse.json(
        { error: "Invalid parameters" },
        { status: 400 }
      );
    }

    const service = await prisma.service.update({
      where: { id: serviceId },
      data: { showStats },
      select: { id: true, showStats: true },
    });

    return NextResponse.json(service);
  } catch (error) {
    console.error("Error updating showStats:", error);
    return NextResponse.json(
      { error: "Failed to update" },
      { status: 500 }
    );
  }
}
