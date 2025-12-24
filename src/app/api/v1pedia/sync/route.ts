import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getServices, extractPlatform } from "@/lib/v1pedia";
import prisma from "@/lib/prisma";

export async function POST() {
  try {
    const session = await auth();

    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch services from v1pedia
    const v1pedServices = await getServices();

    if (!Array.isArray(v1pedServices)) {
      return NextResponse.json(
        { error: "Invalid response from v1pedia API" },
        { status: 500 }
      );
    }

    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const service of v1pedServices) {
      const platform = extractPlatform(service.category_name);
      const rateAsli = typeof service.price === 'number' ? service.price : (parseFloat(String(service.price)) || 0);
      // Default markup 30%
      const rateJual = rateAsli * 1.3;

      try {
        const existing = await prisma.service.findUnique({
          where: { providerId: service.id },
        });

        if (existing) {
          // Update existing service (only update rate if needed)
          await prisma.service.update({
            where: { providerId: service.id },
            data: {
              name: service.service_name,
              category: service.category_name,
              rateAsli: rateAsli,
              minOrder: typeof service.min === 'number' ? service.min : (parseInt(String(service.min)) || 100),
              maxOrder: typeof service.max === 'number' ? service.max : (parseInt(String(service.max)) || 10000),
              description: service.description || null,
            },
          });
          updated++;
        } else {
          // Create new service
          await prisma.service.create({
            data: {
              providerId: service.id,
              name: service.service_name,
              category: service.category_name,
              platform: platform,
              rateAsli: rateAsli,
              rateJual: rateJual,
              minOrder: typeof service.min === 'number' ? service.min : (parseInt(String(service.min)) || 100),
              maxOrder: typeof service.max === 'number' ? service.max : (parseInt(String(service.max)) || 10000),
              description: service.description || null,
              isActive: false,
              isFeatured: false,
            },
          });
          created++;
        }
      } catch (err) {
        console.error(`Error syncing service ${service.id}:`, err);
        skipped++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Sync completed: ${created} created, ${updated} updated, ${skipped} skipped`,
      stats: {
        total: v1pedServices.length,
        created,
        updated,
        skipped,
      },
    });
  } catch (error) {
    console.error("Error syncing services:", error);
    return NextResponse.json(
      { error: "Failed to sync services", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
