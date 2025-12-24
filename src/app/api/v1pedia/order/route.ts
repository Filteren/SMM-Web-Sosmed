import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { addOrder, getOrderStatus } from "@/lib/v1pedia";
import prisma from "@/lib/prisma";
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

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { serviceId, link, quantity, orderId } = body;

    if (!serviceId || !link || !quantity || !orderId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get order to get platform for URL formatting
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { service: { select: { platform: true } } },
    });

    // Format target URL based on platform
    const formattedLink = order ? formatTargetUrl(link, order.service.platform) : link;
    console.log(`[v1pedia Order] Original: ${link}, Formatted: ${formattedLink}`);

    const result = await addOrder(serviceId, formattedLink, quantity);

    if (!result.response || result.data?.msg) {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: "ERROR", notes: result.data?.msg || "Unknown error" },
      });
      return NextResponse.json({ error: result.data?.msg }, { status: 400 });
    }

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
        // Keep default PENDING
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
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const providerOrderId = searchParams.get("orderId");

    if (!providerOrderId) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 }
      );
    }

    const status = await getOrderStatus(parseInt(providerOrderId));
    return NextResponse.json(status.data);
  } catch (error) {
    console.error("Error fetching order status:", error);
    return NextResponse.json(
      { error: "Failed to fetch order status" },
      { status: 500 }
    );
  }
}
