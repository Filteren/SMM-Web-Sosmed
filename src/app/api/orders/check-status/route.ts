import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const invoice = searchParams.get("invoice");

    if (!invoice) {
      return NextResponse.json(
        { error: "Invoice ID is required" },
        { status: 400 }
      );
    }

    // Order ID format: ORD-XXXXXX or just the ID
    // Clean up input - remove prefix if present
    const orderId = invoice.replace(/^(ORD-|INV-)/i, "").trim();
    
    // Try to find by exact ID first, then try with prefix
    let order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        service: {
          select: {
            name: true,
            platform: true,
          },
        },
      },
    });

    // If not found, try searching with the original input as ID
    if (!order) {
      order = await prisma.order.findUnique({
        where: { id: invoice.trim() },
        include: {
          service: {
            select: {
              name: true,
              platform: true,
            },
          },
        },
      });
    }

    if (!order) {
      return NextResponse.json(
        { error: "Order not found", order: null },
        { status: 404 }
      );
    }

    // Return sanitized order data (no sensitive info)
    return NextResponse.json({
      order: {
        id: order.id,
        invoiceId: order.id, // Use id as invoice
        status: order.status,
        paymentStatus: order.paymentStatus,
        serviceName: order.service.name,
        platform: order.service.platform,
        target: order.target,
        quantity: order.quantity,
        price: Number(order.priceSell),
        buyerName: order.buyerName,
        providerOrderId: order.providerOrderId,
        startCount: order.startCount,
        remains: order.remains,
        notes: order.notes,
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Error checking order status:", error);
    return NextResponse.json(
      { error: "Failed to check order status" },
      { status: 500 }
    );
  }
}
