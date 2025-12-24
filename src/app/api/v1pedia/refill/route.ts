import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { refillOrder } from "@/lib/v1pedia";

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

    const result = await refillOrder(parseInt(orderId));

    if (!result.response || result.data.msg) {
      return NextResponse.json(
        { error: result.data.msg || "Failed to refill order" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      refillId: result.data.refill,
    });
  } catch (error) {
    console.error("Error refilling order:", error);
    return NextResponse.json(
      { error: "Failed to refill order" },
      { status: 500 }
    );
  }
}
