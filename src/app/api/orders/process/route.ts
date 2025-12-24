import { NextRequest, NextResponse } from "next/server";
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

// This endpoint is called after payment is confirmed
// It automatically processes the order to v1pedia
export async function POST(request: NextRequest) {
  try {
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

    // Check if already processed
    if (order.providerOrderId) {
      return NextResponse.json({ 
        success: true, 
        message: "Order already processed",
        providerOrderId: order.providerOrderId,
      });
    }

    // Update payment status to PAID first
    await prisma.order.update({
      where: { id: orderId },
      data: { paymentStatus: "PAID" },
    });

    // Format target URL based on platform
    const formattedTarget = formatTargetUrl(order.target, order.service.platform);
    console.log(`[Order Process] Original target: ${order.target}, Formatted: ${formattedTarget}`);

    // Send order to v1pedia
    try {
      const result = await addOrder(
        order.service.providerId,
        formattedTarget,
        order.quantity
      );

      if (!result.response || result.data?.msg) {
        // Failed to process to provider
        await prisma.order.update({
          where: { id: orderId },
          data: { 
            status: "ERROR",
            notes: result.data?.msg || "Failed to process order to provider",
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
        // Immediately get status from v1pedia to sync
        let actualStatus = "PENDING"; // Default to PENDING (v1pedia usually starts with Pending)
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
        } catch (statusError) {
          console.log("Could not get initial status, defaulting to PENDING:", statusError);
        }

        await prisma.order.update({
          where: { id: orderId },
          data: {
            providerOrderId: providerOrderId.toString(),
            status: actualStatus as "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "PARTIAL" | "CANCELLED" | "ERROR" | "REFUNDED",
            startCount,
            remains,
          },
        });

        return NextResponse.json({
          success: true,
          providerOrderId: providerOrderId,
          status: actualStatus,
        });
      }

      return NextResponse.json({
        success: false,
        error: "No order ID returned from provider",
      }, { status: 400 });

    } catch (apiError) {
      console.error("v1pedia API error:", apiError);
      
      // Update order with error
      await prisma.order.update({
        where: { id: orderId },
        data: { 
          status: "ERROR",
          notes: "API Error: " + (apiError instanceof Error ? apiError.message : "Unknown error"),
        },
      });

      return NextResponse.json({
        success: false,
        error: "Failed to connect to provider API",
      }, { status: 500 });
    }

  } catch (error) {
    console.error("Error processing order:", error);
    return NextResponse.json(
      { error: "Failed to process order" },
      { status: 500 }
    );
  }
}

// Bulk process all pending paid orders
export async function PUT() {
  try {
    // Get all pending orders that are paid but not processed
    const pendingOrders = await prisma.order.findMany({
      where: {
        paymentStatus: "PAID",
        status: "PENDING",
        providerOrderId: null,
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

    if (pendingOrders.length === 0) {
      return NextResponse.json({ 
        message: "No pending orders to process",
        processed: 0,
        failed: 0,
      });
    }

    let processed = 0;
    let failed = 0;

    for (const order of pendingOrders) {
      try {
        // Format target URL based on platform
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
            // Keep default PENDING status
          }

          await prisma.order.update({
            where: { id: order.id },
            data: {
              providerOrderId: providerOrderId.toString(),
              status: actualStatus as "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "PARTIAL" | "CANCELLED" | "ERROR" | "REFUNDED",
              startCount,
              remains,
            },
          });
          processed++;
        } else {
          await prisma.order.update({
            where: { id: order.id },
            data: { 
              status: "ERROR",
              notes: result.data?.msg || "Failed to process",
            },
          });
          failed++;
        }
      } catch {
        await prisma.order.update({
          where: { id: order.id },
          data: { 
            status: "ERROR",
            notes: "API connection error",
          },
        });
        failed++;
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return NextResponse.json({
      success: true,
      total: pendingOrders.length,
      processed,
      failed,
    });

  } catch (error) {
    console.error("Error bulk processing orders:", error);
    return NextResponse.json(
      { error: "Failed to bulk process orders" },
      { status: 500 }
    );
  }
}
