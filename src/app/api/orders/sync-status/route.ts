import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getOrderStatus } from "@/lib/v1pedia";

// Map v1pedia status to our status
function mapStatus(v1pediaStatus: string): "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "ERROR" | "CANCELLED" | "PARTIAL" {
  const statusMap: Record<string, "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "ERROR" | "CANCELLED" | "PARTIAL"> = {
    "Pending": "PENDING",
    "Processing": "PROCESSING",
    "In progress": "IN_PROGRESS",
    "Completed": "COMPLETED",
    "Success": "COMPLETED",      // V1pedia uses "Success" for completed orders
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

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }

    // Get order from database
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (!order.providerOrderId) {
      return NextResponse.json({ error: "Order not processed to provider yet" }, { status: 400 });
    }

    // Get status from v1pedia
    const statusResponse = await getOrderStatus(parseInt(order.providerOrderId));

    if (!statusResponse.response || statusResponse.data.msg) {
      return NextResponse.json(
        { error: statusResponse.data.msg || "Failed to get status" },
        { status: 400 }
      );
    }

    const { status, start_count, remains } = statusResponse.data;

    // Parse values (handle both string and number)
    const startCountValue = start_count !== undefined ? 
      (typeof start_count === 'number' ? start_count : parseInt(String(start_count))) : 
      order.startCount;
    const remainsValue = remains !== undefined ? 
      (typeof remains === 'number' ? remains : parseInt(String(remains))) : 
      order.remains;

    // Update order in database
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: status ? mapStatus(status) : order.status,
        startCount: startCountValue,
        remains: remainsValue,
      },
    });

    return NextResponse.json({
      success: true,
      status: updatedOrder.status,
      startCount: updatedOrder.startCount,
      remains: updatedOrder.remains,
      providerStatus: status,
    });
  } catch (error) {
    console.error("Error syncing order status:", error);
    return NextResponse.json(
      { error: "Failed to sync order status" },
      { status: 500 }
    );
  }
}

// Bulk sync multiple orders
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all orders that need status sync
    const orders = await prisma.order.findMany({
      where: {
        providerOrderId: { not: null },
        status: { in: ["PENDING", "PROCESSING", "IN_PROGRESS"] },
      },
      select: {
        id: true,
        providerOrderId: true,
      },
    });

    if (orders.length === 0) {
      return NextResponse.json({ message: "No orders to sync", synced: 0 });
    }

    let synced = 0;
    let failed = 0;

    for (const order of orders) {
      try {
        const statusResponse = await getOrderStatus(parseInt(order.providerOrderId!));

        if (statusResponse.response && !statusResponse.data.msg) {
          const { status, start_count, remains } = statusResponse.data;

          // Parse values (handle both string and number)
          const startCountValue = start_count !== undefined ? 
            (typeof start_count === 'number' ? start_count : parseInt(String(start_count))) : 
            undefined;
          const remainsValue = remains !== undefined ? 
            (typeof remains === 'number' ? remains : parseInt(String(remains))) : 
            undefined;

          await prisma.order.update({
            where: { id: order.id },
            data: {
              status: status ? mapStatus(status) : undefined,
              startCount: startCountValue,
              remains: remainsValue,
            },
          });
          synced++;
        } else {
          failed++;
        }
      } catch {
        failed++;
      }
    }

    return NextResponse.json({
      success: true,
      total: orders.length,
      synced,
      failed,
    });
  } catch (error) {
    console.error("Error bulk syncing orders:", error);
    return NextResponse.json(
      { error: "Failed to bulk sync orders" },
      { status: 500 }
    );
  }
}
