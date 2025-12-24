import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { orderId } = body;

        console.log("[Payment API] Request received for orderId:", orderId);

        if (!orderId) {
            return NextResponse.json(
                { error: "Order ID is required" },
                { status: 400 }
            );
        }

        // Get order
        const order = await prisma.order.findUnique({
            where: { id: orderId },
        });

        console.log("[Payment API] Order found:", order ? order.id : "null");

        if (!order) {
            return NextResponse.json(
                { error: "Order not found" },
                { status: 404 }
            );
        }

        // Check if order is already paid
        if (order.paymentStatus === "PAID") {
            return NextResponse.json(
                { error: "Order sudah dibayar" },
                { status: 400 }
            );
        }

        // Development mode: redirect to mock payment page
        const paymentUrl = `/payment/${orderId}`;

        console.log("[Payment API] Redirecting to mock payment:", paymentUrl);

        return NextResponse.json({
            paymentUrl,
            mode: "development",
        });
    } catch (error) {
        console.error("[Payment API] Error:", error);
        // Return more detailed error message
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: "Failed to create payment", details: errorMessage },
            { status: 500 }
        );
    }
}
