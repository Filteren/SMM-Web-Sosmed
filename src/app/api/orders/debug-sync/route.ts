import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

const API_URL = process.env.V1PEDIA_API_URL || "https://v1pedia.com/api";
const API_ID = process.env.V1PEDIA_API_ID || "";
const API_KEY = process.env.V1PEDIA_API_KEY || "";
const SECRET_KEY = process.env.V1PEDIA_SECRET_KEY || "";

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

    // Get order from database
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        providerOrderId: true,
        status: true,
        startCount: true,
        remains: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (!order.providerOrderId) {
      return NextResponse.json({ error: "Order not processed to provider yet" }, { status: 400 });
    }

    // Direct API call to v1pedia
    const params = new URLSearchParams({
      api_id: API_ID,
      api_key: API_KEY,
      secret_key: SECRET_KEY,
      id: order.providerOrderId,
    });

    console.log("[debug-sync] Request params:", Object.fromEntries(params.entries()));

    const response = await fetch(`${API_URL}/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const rawText = await response.text();
    console.log("[debug-sync] Raw response:", rawText);

    let jsonResponse;
    try {
      jsonResponse = JSON.parse(rawText);
    } catch {
      return NextResponse.json({
        error: "Failed to parse response",
        rawResponse: rawText,
        order: order,
      });
    }

    return NextResponse.json({
      order: order,
      v1pediaResponse: jsonResponse,
      rawResponse: rawText,
      analysis: {
        hasResponse: jsonResponse.response,
        hasData: !!jsonResponse.data,
        statusField: jsonResponse.data?.status || jsonResponse.status,
        allFields: Object.keys(jsonResponse.data || jsonResponse),
      },
    });
  } catch (error) {
    console.error("Debug sync error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
