import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      select: {
        id: true,
        providerId: true,
        name: true,
        platform: true,
        category: true,
        rateAsli: true,
        rateJual: true,
        minOrder: true,
        maxOrder: true,
        description: true,
        averageTime: true,
        refill: true,
        cancel: true,
        tags: true,
        customNotes: true,
      },
      orderBy: [
        { platform: "asc" },
        { name: "asc" },
      ],
    });

    const serialized = services.map(s => ({
      ...s,
      rateAsli: s.rateAsli.toString(),
      rateJual: s.rateJual.toString(),
    }));

    return NextResponse.json(serialized);
  } catch (error) {
    console.error("Error fetching active services:", error);
    return NextResponse.json(
      { error: "Failed to fetch services" },
      { status: 500 }
    );
  }
}
