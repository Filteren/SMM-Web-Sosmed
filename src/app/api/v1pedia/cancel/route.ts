import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { cancelOrder } from "@/lib/v1pedia";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { orderId, localOrderId } = body;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }

    const result = await cancelOrder(parseInt(orderId));

    if (!result.response || result.data.msg) {
      return NextResponse.json(
        { error: result.data.msg || "Failed to cancel order" },
        { status: 400 }
      );
    }

    // Update local order status if localOrderId provided
    if (localOrderId) {
      await prisma.order.update({
        where: { id: localOrderId },
        data: { status: "CANCELLED" },
      });
    }

    return NextResponse.json({
      success: true,
      cancelled: result.data.cancel,
    });
  } catch (error) {
    console.error("Error cancelling order:", error);
    return NextResponse.json(
      { error: "Failed to cancel order" },
      { status: 500 }
    );
  }
}
