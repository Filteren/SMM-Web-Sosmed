import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { extractPlatform } from "@/lib/v1pedia";

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: [
        { isFeatured: "desc" },
        { platform: "asc" },
        { name: "asc" },
      ],
      select: {
        id: true,
        providerId: true,
        name: true,
        platform: true,
        category: true,
        rateJual: true,
        minOrder: true,
        maxOrder: true,
        labels: {
          select: {
            label: true,
          },
        },
        tags: {
          select: {
            tag: true,
          },
        },
        isFeatured: true,
        description: true,
        averageTime: true,
        refill: true,
        cancel: true,
        trafficStats: true,
        showStats: true,
      },
    });

    // Get completed orders count per service
    const orderCounts = await prisma.order.groupBy({
      by: ["serviceId"],
      where: { status: "COMPLETED" },
      _count: { id: true },
    });

    const orderCountMap = new Map(
      orderCounts.map(o => [o.serviceId, o._count.id])
    );

    // Convert Decimal to string for JSON serialization
    const serializedServices = services.map((service) => {
      const stats = (service.trafficStats as { views: number; clicks: number; orders: number }) || {
        views: 0,
        clicks: 0,
        orders: 0,
      };
      
      return {
        ...service,
        rateJual: service.rateJual.toString(),
        trafficStats: {
          ...stats,
          orders: orderCountMap.get(service.id) || 0,
        },
      };
    });

    return NextResponse.json(serializedServices);
  } catch (error) {
    console.error("Error fetching services:", error);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const {
      providerId,
      name,
      category,
      type,
      rateAsli,
      rateJual,
      minOrder,
      maxOrder,
      refill,
      cancel,
      description,
      isFeatured,
      isActive,
      customNotes,
      averageTime,
      labelIds,
      tagIds,
    } = body;

    // Validate required fields
    if (!providerId || !name || !category || !rateAsli || !rateJual || !minOrder || !maxOrder) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if service with same providerId already exists
    const existingService = await prisma.service.findUnique({
      where: { providerId: parseInt(providerId) },
    });

    if (existingService) {
      return NextResponse.json(
        { error: "Layanan dengan ID provider ini sudah ada" },
        { status: 400 }
      );
    }

    // Extract platform from category
    const platform = extractPlatform(category);

    // Map type to valid ServiceType enum
    const validTypes = ["DEFAULT", "PACKAGE", "CUSTOM_COMMENTS", "SUBSCRIPTION"];
    const serviceType = validTypes.includes(type?.toUpperCase()) ? type.toUpperCase() : "DEFAULT";

    // Create new service
    const service = await prisma.service.create({
      data: {
        providerId: parseInt(providerId),
        name,
        category,
        platform,
        type: serviceType,
        rateAsli: parseFloat(rateAsli),
        rateJual: parseFloat(rateJual),
        minOrder: parseInt(minOrder),
        maxOrder: parseInt(maxOrder),
        refill: refill || false,
        cancel: cancel || false,
        description: description || null,
        averageTime: averageTime || null,
        customNotes: customNotes || [],
        isFeatured: isFeatured || false,
        isActive: isActive !== false,
      },
    });

    // Create labels if provided
    if (Array.isArray(labelIds) && labelIds.length > 0) {
      await prisma.serviceLabelOnService.createMany({
        data: labelIds.map((labelId: number) => ({
          serviceId: service.id,
          labelId,
        })),
      });
    }

    // Create tags if provided
    if (Array.isArray(tagIds) && tagIds.length > 0) {
      await prisma.serviceTagOnService.createMany({
        data: tagIds.map((tagId: number) => ({
          serviceId: service.id,
          tagId,
        })),
      });
    }

    return NextResponse.json({
      ...service,
      rateAsli: service.rateAsli.toString(),
      rateJual: service.rateJual.toString(),
    });
  } catch (error) {
    console.error("Error creating service:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to create service", details: errorMessage },
      { status: 500 }
    );
  }
}
