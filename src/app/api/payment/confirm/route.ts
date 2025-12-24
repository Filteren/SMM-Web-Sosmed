import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { addOrder, getOrderStatus } from "@/lib/v1pedia";
import { formatTargetUrl } from "@/lib/helpers";
import { cancelPaymentReminders, sendOrderNotification } from "@/lib/chatbot";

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
        const { orderId, paymentMethod } = body;

        console.log("[Payment Confirm] Processing payment for order:", orderId, "method:", paymentMethod);

        if (!orderId) {
            return NextResponse.json(
                { error: "Order ID is required" },
                { status: 400 }
            );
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
            return NextResponse.json(
                { error: "Order not found" },
                { status: 404 }
            );
        }

        // Check if already paid
        if (order.paymentStatus === "PAID") {
            return NextResponse.json({
                success: true,
                message: "Order already paid",
                providerOrderId: order.providerOrderId,
            });
        }

        // Update payment status to PAID
        await prisma.order.update({
            where: { id: orderId },
            data: { paymentStatus: "PAID" },
        });

        // Cancel any pending payment reminders and send confirmation notification
        try {
            await cancelPaymentReminders(orderId);
            await sendOrderNotification(orderId, "paymentConfirmed");
        } catch (notifyError) {
            console.error("Failed to send payment notification:", notifyError);
        }

        console.log("[Payment Confirm] Order marked as PAID, now sending to V1pedia...");

        // Delete any existing transaction for this order
        await prisma.transaction.deleteMany({
            where: { orderId: orderId },
        });

        // Create transaction record for mock payment
        await prisma.transaction.create({
            data: {
                userId: order.userId,
                orderId: order.id,
                type: "ORDER_PAYMENT",
                amount: order.priceSell,
                gateway: "MOCK_PAYMENT",
                referenceId: `MOCK-${Date.now()}`,
                status: "SUCCESS",
                metadata: {
                    paymentMethod,
                    mode: "development",
                    processedAt: new Date().toISOString(),
                },
            },
        });

        // Now process the order to V1pedia
        if (order.providerOrderId) {
            console.log("[Payment Confirm] Order already has providerOrderId:", order.providerOrderId);
            return NextResponse.json({
                success: true,
                message: "Payment confirmed, order already processed",
                providerOrderId: order.providerOrderId,
            });
        }

        // Format target URL based on platform
        const formattedTarget = formatTargetUrl(order.target, order.service.platform);
        console.log(`[Payment Confirm] Sending to V1pedia: service=${order.service.providerId}, target=${formattedTarget}, qty=${order.quantity}`);

        try {
            console.log("[Payment Confirm] V1pedia API call params:", {
                serviceProviderId: order.service.providerId,
                formattedTarget,
                quantity: order.quantity,
                originalTarget: order.target,
                platform: order.service.platform,
            });

            const result = await addOrder(
                order.service.providerId,
                formattedTarget,
                order.quantity
            );

            console.log("[Payment Confirm] V1pedia raw response:", JSON.stringify(result, null, 2));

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
                    error: result.data?.msg || "Failed to process order to V1pedia",
                    paymentSuccess: true,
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
                } catch (statusError) {
                    console.log("[Payment Confirm] Could not get initial status:", statusError);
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

                console.log("[Payment Confirm] Order processed successfully! Provider ID:", providerOrderId);

                return NextResponse.json({
                    success: true,
                    message: "Payment confirmed and order sent to provider",
                    providerOrderId: providerOrderId,
                    status: actualStatus,
                });
            }

            return NextResponse.json({
                success: false,
                error: "No order ID returned from provider",
                paymentSuccess: true,
            }, { status: 400 });

        } catch (apiError) {
            console.error("[Payment Confirm] V1pedia API error:", apiError);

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
                error: "Failed to connect to provider API: " + (apiError instanceof Error ? apiError.message : "Unknown error"),
                paymentSuccess: true,
            }, { status: 500 });
        }

    } catch (error) {
        console.error("[Payment Confirm] Error:", error);
        return NextResponse.json(
            { error: "Failed to process payment", details: error instanceof Error ? error.message : "Unknown error" },
            { status: 500 }
        );
    }
}
