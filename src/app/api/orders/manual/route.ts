import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { generateInvoiceId } from "@/lib/helpers";
import { addOrder, getServices, extractPlatform } from "@/lib/v1pedia";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { serviceId, providerId, target, quantity, notes, customRate, isDirectApi } = body;

    if (!target || !quantity) {
      return NextResponse.json({ error: "Target dan quantity wajib diisi" }, { status: 400 });
    }

    const orderId = generateInvoiceId();

    if (isDirectApi && providerId) {
      const v1Services = await getServices();
      const v1Service = v1Services.find(s => s.id === providerId);
      
      if (!v1Service) {
        return NextResponse.json({ error: "Layanan V1pedia tidak ditemukan" }, { status: 404 });
      }

      if (quantity < v1Service.min || quantity > v1Service.max) {
        return NextResponse.json(
          { error: `Quantity harus antara ${v1Service.min} dan ${v1Service.max}` },
          { status: 400 }
        );
      }

      let dbService = await prisma.service.findFirst({
        where: { providerId: providerId },
      });

      if (!dbService) {
        dbService = await prisma.service.create({
          data: {
            providerId: providerId,
            name: v1Service.service_name,
            platform: extractPlatform(v1Service.category_name),
            category: v1Service.category_name,
            type: v1Service.type as "DEFAULT" | "PACKAGE" | "CUSTOM_COMMENTS" | "SUBSCRIPTION",
            rateAsli: v1Service.price,
            rateJual: v1Service.price * 1.3,
            minOrder: v1Service.min,
            maxOrder: v1Service.max,
            refill: v1Service.refill,
            cancel: v1Service.cancel,
            description: v1Service.description || null,
            isActive: true,
            isFeatured: false,
          },
        });
      }

      const priceModal = (v1Service.price * quantity) / 1000;

      try {
        const v1Response = await addOrder(providerId, target, quantity);
        
        if (!v1Response.response) {
          return NextResponse.json(
            { error: v1Response.data?.msg || "Gagal membuat order ke V1pedia" },
            { status: 400 }
          );
        }

        const providerOrderId = v1Response.data?.id || v1Response.data?.order_id;

        const order = await prisma.order.create({
          data: {
            id: orderId,
            userId: session.user.id,
            serviceId: dbService.id,
            target,
            quantity,
            priceSell: priceModal,
            priceModal: priceModal,
            profit: 0,
            status: "PROCESSING",
            paymentStatus: "PAID",
            isManual: true,
            providerOrderId: providerOrderId?.toString(),
            notes: notes || `Direct V1pedia Order - Service ID: ${providerId}`,
          },
        });

        return NextResponse.json({
          success: true,
          orderId: order.id,
          providerOrderId,
          message: "Order berhasil dikirim ke V1pedia",
        });
      } catch (apiError) {
        console.error("V1pedia API Error:", apiError);
        return NextResponse.json(
          { error: "Gagal menghubungi API V1pedia" },
          { status: 500 }
        );
      }
    }

    if (!serviceId) {
      return NextResponse.json({ error: "Service ID wajib diisi" }, { status: 400 });
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      return NextResponse.json({ error: "Layanan tidak ditemukan" }, { status: 404 });
    }

    if (quantity < service.minOrder || quantity > service.maxOrder) {
      return NextResponse.json(
        { error: `Quantity harus antara ${service.minOrder} dan ${service.maxOrder}` },
        { status: 400 }
      );
    }

    const rateJual = customRate ? Number(customRate) : Number(service.rateJual);
    const rateAsli = Number(service.rateAsli);
    const priceSell = (rateJual * quantity) / 1000;
    const priceModal = (rateAsli * quantity) / 1000;
    const profit = priceSell - priceModal;

    try {
      const v1Response = await addOrder(service.providerId, target, quantity);
      
      if (!v1Response.response) {
        return NextResponse.json(
          { error: v1Response.data?.msg || "Gagal membuat order ke V1pedia" },
          { status: 400 }
        );
      }

      const providerOrderId = v1Response.data?.id || v1Response.data?.order_id;

      const order = await prisma.order.create({
        data: {
          id: orderId,
          userId: session.user.id,
          serviceId: service.id,
          target,
          quantity,
          priceSell,
          priceModal,
          profit,
          status: "PROCESSING",
          paymentStatus: "PAID",
          isManual: true,
          providerOrderId: providerOrderId?.toString(),
          notes: notes || null,
        },
      });

      return NextResponse.json({
        success: true,
        orderId: order.id,
        providerOrderId,
        totalPrice: priceSell,
        profit,
        message: "Order berhasil dibuat dan dikirim ke provider",
      });
    } catch (apiError) {
      console.error("V1pedia API Error:", apiError);
      
      const order = await prisma.order.create({
        data: {
          id: orderId,
          userId: session.user.id,
          serviceId: service.id,
          target,
          quantity,
          priceSell,
          priceModal,
          profit,
          status: "PENDING",
          paymentStatus: "PAID",
          isManual: true,
          notes: notes ? `${notes}\n[API Error - Perlu retry manual]` : "[API Error - Perlu retry manual]",
        },
      });

      return NextResponse.json({
        success: true,
        orderId: order.id,
        warning: "Order dibuat tapi gagal terkirim ke provider. Silakan retry manual.",
        totalPrice: priceSell,
        profit,
      });
    }
  } catch (error) {
    console.error("Error creating manual order:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat order" },
      { status: 500 }
    );
  }
}
