import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { addOrder, getOrderStatus } from "@/lib/v1pedia";
import { formatTargetUrl } from "@/lib/helpers";

// Map v1pedia status to our status
function mapV1pediaStatus(v1pediaStatus: string): string {
  const statusMap: Record<string, string> = {
    "Pending": "PENDING",
    "In progress": "IN_PROGRESS",
    "Processing": "PROCESSING",
    "Completed": "COMPLETED",
    "Partial": "PARTIAL",
    "Canceled": "CANCELLED",
    "Cancelled": "CANCELLED",
    "Refunded": "REFUNDED",
    "Error": "ERROR",
  };
  return statusMap[v1pediaStatus] || "PENDING";
}

// Retry a single order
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

    // Get order with service details
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        service: {
          select: {
            id: true,
            providerId: true,
            name: true,
            platform: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Only allow retry for ERROR or CANCELLED orders
    if (!["ERROR", "CANCELLED"].includes(order.status)) {
      return NextResponse.json({ 
        error: `Cannot retry order with status: ${order.status}. Only ERROR or CANCELLED orders can be retried.` 
      }, { status: 400 });
    }

    // Format target URL based on platform
    const formattedTarget = formatTargetUrl(order.target, order.service.platform);
    console.log(`[Order Retry] Order: ${orderId}, Original: ${order.target}, Formatted: ${formattedTarget}`);

    // Try to process the order to v1pedia
    try {
      const result = await addOrder(
        order.service.providerId,
        formattedTarget,
        order.quantity
      );

      if (!result.response || result.data?.msg) {
        // Still failed
        await prisma.order.update({
          where: { id: orderId },
          data: { 
            notes: `Retry failed: ${result.data?.msg || "Unknown error"}`,
          },
        });

        return NextResponse.json({
          success: false,
          error: result.data?.msg || "Failed to process order",
        }, { status: 400 });
      }

      // Success - update order with provider order ID
      const providerOrderId = result.data?.id || result.data?.order_id;
      if (providerOrderId) {
        // Get actual status from v1pedia
        let actualStatus = "PENDING";
        let startCount: number | null = null;
        let remains: number | null = null;

        try {
          const statusResult = await getOrderStatus(providerOrderId);
          if (statusResult.response && statusResult.data?.status) {
            actualStatus = mapV1pediaStatus(statusResult.data.status);
            const sc = statusResult.data.start_count;
            const rm = statusResult.data.remains;
            startCount = sc !== undefined ? (typeof sc === 'number' ? sc : parseInt(String(sc))) : null;
            remains = rm !== undefined ? (typeof rm === 'number' ? rm : parseInt(String(rm))) : null;
          }
        } catch {
          // Keep default PENDING status
        }

        await prisma.order.update({
          where: { id: orderId },
          data: {
            providerOrderId: providerOrderId.toString(),
            status: actualStatus as "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "PARTIAL" | "CANCELLED" | "ERROR" | "REFUNDED",
            startCount,
            remains,
            notes: null, // Clear previous error notes
          },
        });

        return NextResponse.json({
          success: true,
          providerOrderId: providerOrderId,
          status: actualStatus,
          message: "Order successfully retried",
        });
      }

      return NextResponse.json({
        success: false,
        error: "No order ID returned from provider",
      }, { status: 400 });

    } catch (apiError) {
      console.error("v1pedia API error on retry:", apiError);
      
      await prisma.order.update({
        where: { id: orderId },
        data: { 
          notes: "Retry API Error: " + (apiError instanceof Error ? apiError.message : "Unknown error"),
        },
      });

      return NextResponse.json({
        success: false,
        error: apiError instanceof Error ? apiError.message : "Failed to connect to provider API",
      }, { status: 500 });
    }

  } catch (error) {
    console.error("Error retrying order:", error);
    return NextResponse.json(
      { error: "Failed to retry order" },
      { status: 500 }
    );
  }
}

// Reset order to PENDING (without processing)
export async function PUT(request: NextRequest) {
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

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Only allow reset for ERROR or CANCELLED orders
    if (!["ERROR", "CANCELLED"].includes(order.status)) {
      return NextResponse.json({ 
        error: `Cannot reset order with status: ${order.status}` 
      }, { status: 400 });
    }

    // Reset to PENDING
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "PENDING",
        providerOrderId: null,
        startCount: null,
        remains: null,
        notes: null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Order reset to PENDING",
    });

  } catch (error) {
    console.error("Error resetting order:", error);
    return NextResponse.json(
      { error: "Failed to reset order" },
      { status: 500 }
    );
  }
}

// Retry all ERROR orders
export async function PATCH() {
  try {
    const session = await auth();
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all error orders
    const errorOrders = await prisma.order.findMany({
      where: {
        status: "ERROR",
        paymentStatus: "PAID",
      },
      include: {
        service: {
          select: {
            id: true,
            providerId: true,
            name: true,
            platform: true,
          },
        },
      },
    });

    if (errorOrders.length === 0) {
      return NextResponse.json({ 
        message: "No error orders to retry",
        retried: 0,
        failed: 0,
      });
    }

    let retried = 0;
    let failed = 0;

    for (const order of errorOrders) {
      try {
        const formattedTarget = formatTargetUrl(order.target, order.service.platform);
        
        const result = await addOrder(
          order.service.providerId,
          formattedTarget,
          order.quantity
        );

        const providerOrderId = result.data?.id || result.data?.order_id;
        if (result.response && providerOrderId) {
          // Get actual status from v1pedia
          let actualStatus = "PENDING";
          let startCount: number | null = null;
          let remains: number | null = null;

          try {
            const statusResult = await getOrderStatus(providerOrderId);
            if (statusResult.response && statusResult.data?.status) {
              actualStatus = mapV1pediaStatus(statusResult.data.status);
              const sc = statusResult.data.start_count;
              const rm = statusResult.data.remains;
              startCount = sc !== undefined ? (typeof sc === 'number' ? sc : parseInt(String(sc))) : null;
              remains = rm !== undefined ? (typeof rm === 'number' ? rm : parseInt(String(rm))) : null;
            }
          } catch {
            // Keep default PENDING
          }

          await prisma.order.update({
            where: { id: order.id },
            data: {
              providerOrderId: providerOrderId.toString(),
              status: actualStatus as "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "PARTIAL" | "CANCELLED" | "ERROR" | "REFUNDED",
              startCount,
              remains,
              notes: null,
            },
          });
          retried++;
        } else {
          await prisma.order.update({
            where: { id: order.id },
            data: { 
              notes: `Retry failed: ${result.data?.msg || "Unknown error"}`,
            },
          });
          failed++;
        }
      } catch {
        failed++;
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return NextResponse.json({
      success: true,
      total: errorOrders.length,
      retried,
      failed,
    });

  } catch (error) {
    console.error("Error bulk retrying orders:", error);
    return NextResponse.json(
      { error: "Failed to bulk retry orders" },
      { status: 500 }
    );
  }
}
