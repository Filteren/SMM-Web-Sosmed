import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { mapMidtransStatus, verifySignature } from "@/lib/midtrans";
import { addOrder, getOrderStatus } from "@/lib/v1pedia";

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
    const body = await request.json();

    const {
      order_id,
      transaction_status,
      fraud_status,
      status_code,
      gross_amount,
      signature_key,
    } = body;

    const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
    const isValid = verifySignature(
      order_id,
      status_code,
      gross_amount,
      serverKey,
      signature_key
    );

    if (!isValid) {
      console.error("Invalid signature for order:", order_id);
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const status = mapMidtransStatus(transaction_status, fraud_status);

    const transaction = await prisma.transaction.findFirst({
      where: { orderId: order_id },
      include: { order: { include: { service: true, user: true } } },
    });

    if (!transaction) {
      console.error("Transaction not found for order:", order_id);
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    await prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        status,
        metadata: body,
      },
    });

    if (status === "SUCCESS" && transaction.order) {
      await prisma.order.update({
        where: { id: transaction.order.id },
        data: { paymentStatus: "PAID" },
      });

      const service = transaction.order.service;
      const orderResult = await addOrder(
        service.providerId,
        transaction.order.target,
        transaction.order.quantity
      );

      const providerOrderId = orderResult.data?.id || orderResult.data?.order_id;
      if (orderResult.response && providerOrderId) {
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
          where: { id: transaction.order.id },
          data: {
            status: actualStatus as "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "PARTIAL" | "CANCELLED" | "ERROR" | "REFUNDED",
            providerOrderId: providerOrderId.toString(),
            startCount,
            remains,
          },
        });

        await prisma.transaction.create({
          data: {
            userId: transaction.userId,
            type: "API_EXPENSE",
            amount: transaction.order.priceModal,
            status: "SUCCESS",
            metadata: { providerOrderId: providerOrderId },
          },
        });
      } else if (!orderResult.response || orderResult.data?.msg) {
        await prisma.order.update({
          where: { id: transaction.order.id },
          data: {
            status: "ERROR",
            notes: orderResult.data?.msg || "Unknown error",
          },
        });
      }
    } else if (status === "EXPIRED") {
      if (transaction.order) {
        await prisma.order.update({
          where: { id: transaction.order.id },
          data: { paymentStatus: "EXPIRED", status: "CANCELLED" },
        });
      }
    } else if (status === "FAILED") {
      if (transaction.order) {
        await prisma.order.update({
          where: { id: transaction.order.id },
          data: { paymentStatus: "EXPIRED", status: "CANCELLED" },
        });
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
