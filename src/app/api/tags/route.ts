import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const tags = await prisma.serviceTag.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: { select: { services: true } },
      },
    });

    return NextResponse.json(tags);
  } catch (error) {
    console.error("Error fetching tags:", error);
    return NextResponse.json(
      { error: "Failed to fetch tags" },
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
    const { name, icon, color, bgColor, textColor, isActive, sortOrder } = body;

    if (!name || !color || !bgColor) {
      return NextResponse.json(
        { error: "Nama, color, dan bgColor harus diisi" },
        { status: 400 }
      );
    }

    const existing = await prisma.serviceTag.findUnique({
      where: { name },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Tag dengan nama ini sudah ada" },
        { status: 400 }
      );
    }

    const tag = await prisma.serviceTag.create({
      data: {
        name,
        icon: icon || null,
        color,
        bgColor,
        textColor: textColor || "#FFFFFF",
        isActive: isActive ?? true,
        sortOrder: sortOrder ?? 0,
      },
    });

    return NextResponse.json(tag, { status: 201 });
  } catch (error) {
    console.error("Error creating tag:", error);
    return NextResponse.json(
      { error: "Failed to create tag" },
      { status: 500 }
    );
  }
}
