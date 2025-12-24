import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

const API_URL = process.env.V1PEDIA_API_URL || "https://v1pedia.com/api";
const API_ID = process.env.V1PEDIA_API_ID || "";
const API_KEY = process.env.V1PEDIA_API_KEY || "";
const SECRET_KEY = process.env.V1PEDIA_SECRET_KEY || "";
const CRON_SECRET = process.env.CRON_SECRET || "";

// Map v1pedia status to our status
function mapStatus(v1pediaStatus: string): "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "ERROR" | "CANCELLED" | "PARTIAL" {
  const statusMap: Record<string, "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "ERROR" | "CANCELLED" | "PARTIAL"> = {
    "Pending": "PENDING",
    "Processing": "PROCESSING",
    "In progress": "IN_PROGRESS",
    "Completed": "COMPLETED",
    "Success": "COMPLETED",
    "Complete": "COMPLETED",
    "Partial": "PARTIAL",
    "Canceled": "CANCELLED",
    "Cancelled": "CANCELLED",
    "Refunded": "CANCELLED",
    "Error": "ERROR",
    "Fail": "ERROR",
    "Failed": "ERROR",
  };
  return statusMap[v1pediaStatus] || "PROCESSING";
}

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get("authorization");
    const urlSecret = request.nextUrl.searchParams.get("secret");
    
    const providedSecret = authHeader?.replace("Bearer ", "") || urlSecret;
    
    if (!CRON_SECRET || providedSecret !== CRON_SECRET) {
      console.log("[Cron] Unauthorized access attempt");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[Cron] Starting auto sync...");

    // Get all orders that need status sync
    const orders = await prisma.order.findMany({
      where: {
        providerOrderId: { not: null },
        status: { in: ["PENDING", "PROCESSING", "IN_PROGRESS"] },
        paymentStatus: "PAID",
      },
      select: {
        id: true,
        providerOrderId: true,
        status: true,
      },
    });

    if (orders.length === 0) {
      console.log("[Cron] No orders to sync");
      return NextResponse.json({ 
        success: true, 
        message: "No orders to sync", 
        synced: 0,
        timestamp: new Date().toISOString(),
      });
    }

    console.log(`[Cron] Found ${orders.length} orders to sync`);

    let synced = 0;
    let completed = 0;
    let failed = 0;
    const results: { id: string; oldStatus: string; newStatus: string; }[] = [];

    for (const order of orders) {
      try {
        // Call v1pedia API
        const params = new URLSearchParams({
          api_id: API_ID,
          api_key: API_KEY,
          secret_key: SECRET_KEY,
          id: order.providerOrderId!,
        });

        const response = await fetch(`${API_URL}/status`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: params.toString(),
        });

        const data = await response.json();

        if (data.response && data.data && data.data.status) {
          const newStatus = mapStatus(data.data.status);
          
          // Only update if status changed
          if (newStatus !== order.status) {
            await prisma.order.update({
              where: { id: order.id },
              data: {
                status: newStatus,
                startCount: data.data.start_count !== undefined ? 
                  (typeof data.data.start_count === 'number' ? data.data.start_count : parseInt(String(data.data.start_count))) : 
                  undefined,
                remains: data.data.remains !== undefined ? 
                  (typeof data.data.remains === 'number' ? data.data.remains : parseInt(String(data.data.remains))) : 
                  undefined,
              },
            });

            results.push({
              id: order.id,
              oldStatus: order.status,
              newStatus: newStatus,
            });

            if (newStatus === "COMPLETED") completed++;
          }
          synced++;
        } else {
          failed++;
        }
      } catch (error) {
        console.error(`[Cron] Error syncing ${order.id}:`, error);
        failed++;
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log(`[Cron] Sync complete: ${synced} synced, ${completed} completed, ${failed} failed`);

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      total: orders.length,
      synced,
      completed,
      failed,
      statusChanges: results,
    });
  } catch (error) {
    console.error("[Cron] Sync error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
