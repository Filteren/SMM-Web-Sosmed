import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Get orders with PAID payment status (for auto processing dashboard)
        const orders = await prisma.order.findMany({
            where: {
                paymentStatus: "PAID",
            },
            include: {
                user: {
                    select: {
                        name: true,
                        phone: true,
                    },
                },
                service: {
                    select: {
                        id: true,
                        providerId: true,
                        name: true,
                        platform: true,
                        category: true,
                        refill: true,
                        cancel: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
            take: 500, // Limit to prevent performance issues
        });

        const formattedOrders = orders.map(order => ({
            ...order,
            priceModal: order.priceModal.toString(),
            priceSell: order.priceSell.toString(),
            profit: order.profit.toString(),
        }));

        return NextResponse.json(formattedOrders);
    } catch (error) {
        console.error("Error fetching orders status:", error);
        return NextResponse.json(
            { error: "Failed to fetch orders" },
            { status: 500 }
        );
    }
}
