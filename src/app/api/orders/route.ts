import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { generateInvoiceId, formatPhone } from "@/lib/helpers";
import { schedulePaymentReminders } from "@/lib/chatbot";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        service: {
          select: {
            id: true,
            name: true,
            platform: true,
            category: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedOrders = orders.map(order => ({
      ...order,
      priceModal: order.priceModal.toString(),
      priceSell: order.priceSell.toString(),
      profit: order.profit.toString(),
    }));

    return NextResponse.json(formattedOrders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { serviceId, buyerName, target, quantity, whatsapp } = body;

    if (!serviceId || !target || !quantity || !whatsapp) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service || !service.isActive) {
      return NextResponse.json(
        { error: "Service not found or inactive" },
        { status: 404 }
      );
    }

    if (quantity < service.minOrder || quantity > service.maxOrder) {
      return NextResponse.json(
        { error: `Quantity must be between ${service.minOrder} and ${service.maxOrder}` },
        { status: 400 }
      );
    }

    const phone = formatPhone(whatsapp);

    let user = await prisma.user.findUnique({
      where: { phone },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          email: `${phone}@temp.local`,
          role: "USER",
        },
      });
    }

    const rateJual = Number(service.rateJual);
    const rateAsli = Number(service.rateAsli);
    const priceSell = (rateJual * quantity) / 1000;
    const priceModal = (rateAsli * quantity) / 1000;
    const profit = priceSell - priceModal;

    const orderId = generateInvoiceId();

    const order = await prisma.order.create({
      data: {
        id: orderId,
        userId: user.id,
        serviceId: service.id,
        buyerName: buyerName || null,
        target,
        quantity,
        priceSell,
        priceModal,
        profit,
        status: "PENDING",
        paymentStatus: "UNPAID",
      },
    });

    // Schedule payment reminder messages
    try {
      await schedulePaymentReminders(order.id);
    } catch (reminderError) {
      console.error("Failed to schedule payment reminders:", reminderError);
      // Don't fail the order creation if reminders fail
    }

    return NextResponse.json({ orderId: order.id });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

