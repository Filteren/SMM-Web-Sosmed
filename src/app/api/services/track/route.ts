import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { serviceId, type } = body;

    if (!serviceId || !type) {
      return NextResponse.json(
        { error: "Missing serviceId or type" },
        { status: 400 }
      );
    }

    if (!["view", "click"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid type. Must be 'view' or 'click'" },
        { status: 400 }
      );
    }

    // Get current stats
    const service = await prisma.service.findUnique({
      where: { id: parseInt(serviceId) },
      select: { trafficStats: true },
    });

    if (!service) {
      return NextResponse.json(
        { error: "Service not found" },
        { status: 404 }
      );
    }

    // Parse current stats or use defaults
    const currentStats = (service.trafficStats as { views: number; clicks: number; orders: number }) || {
      views: 0,
      clicks: 0,
      orders: 0,
    };

    // Increment the appropriate counter
    const updatedStats = {
      ...currentStats,
      [type === "view" ? "views" : "clicks"]: 
        (type === "view" ? currentStats.views : currentStats.clicks) + 1,
    };

    // Update the service
    await prisma.service.update({
      where: { id: parseInt(serviceId) },
      data: { trafficStats: updatedStats },
    });

    return NextResponse.json({ success: true, stats: updatedStats });
  } catch (error) {
    console.error("Error tracking service:", error);
    return NextResponse.json(
      { error: "Failed to track" },
      { status: 500 }
    );
  }
}
