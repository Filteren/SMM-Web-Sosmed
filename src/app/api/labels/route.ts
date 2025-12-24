import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const labels = await prisma.serviceLabel.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: { select: { services: true } },
      },
    });

    return NextResponse.json(labels);
  } catch (error) {
    console.error("Error fetching labels:", error);
    return NextResponse.json(
      { error: "Failed to fetch labels" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, icon, color, bgColor, textColor, position, isActive, sortOrder } = body;

    if (!name || !color || !bgColor) {
      return NextResponse.json(
        { error: "Nama, color, dan bgColor harus diisi" },
        { status: 400 }
      );
    }

    const existing = await prisma.serviceLabel.findUnique({
      where: { name },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Label dengan nama ini sudah ada" },
        { status: 400 }
      );
    }

    const label = await prisma.serviceLabel.create({
      data: {
        name,
        icon: icon || null,
        color,
        bgColor,
        textColor: textColor || "#FFFFFF",
        position: position || "top-right",
        isActive: isActive ?? true,
        sortOrder: sortOrder ?? 0,
      },
    });

    return NextResponse.json(label, { status: 201 });
  } catch (error) {
    console.error("Error creating label:", error);
    return NextResponse.json(
      { error: "Failed to create label" },
      { status: 500 }
    );
  }
}
