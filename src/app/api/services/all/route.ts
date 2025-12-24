import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();

    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const services = await prisma.service.findMany({
      orderBy: [
        { isActive: "desc" },
        { isFeatured: "desc" },
        { platform: "asc" },
        { name: "asc" },
      ],
      select: {
        id: true,
        providerId: true,
        name: true,
        category: true,
        platform: true,
        rateAsli: true,
        rateJual: true,
        minOrder: true,
        maxOrder: true,
        description: true,
        averageTime: true,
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
        customNotes: true,
        isActive: true,
        isFeatured: true,
      },
    });

    const serialized = services.map((s) => ({
      ...s,
      rateAsli: s.rateAsli.toString(),
      rateJual: s.rateJual.toString(),
    }));

    return NextResponse.json(serialized);
  } catch (error) {
    console.error("Error fetching services:", error);
    return NextResponse.json(
      { error: "Failed to fetch services" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const session = await auth();

    if (!session || session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized - Only Super Admin" }, { status: 401 });
    }

    // Delete all services that have no orders
    const result = await prisma.service.deleteMany({
      where: {
        orders: {
          none: {}
        }
      }
    });

    return NextResponse.json({ 
      success: true, 
      deleted: result.count,
      message: `${result.count} layanan berhasil dihapus`
    });
  } catch (error) {
    console.error("Error deleting all services:", error);
    return NextResponse.json(
      { error: "Failed to delete services" },
      { status: 500 }
    );
  }
}
