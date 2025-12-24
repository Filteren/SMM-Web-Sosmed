import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Get all chat sessions with filters
 */
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status");
        const category = searchParams.get("category");
        const type = searchParams.get("type"); // WHATSAPP, WEBSITE_WIDGET
        const isComplaint = searchParams.get("isComplaint");
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");

        // Build where clause
        const where: Record<string, unknown> = {};

        if (status && status !== "all") {
            where.status = status;
        }
        if (category && category !== "all") {
            where.category = category;
        }
        if (type && type !== "all") {
            where.type = type;
        }
        if (isComplaint === "true") {
            where.isComplaint = true;
        }

        // Get sessions with pagination
        const [sessions, total] = await Promise.all([
            prisma.chatSession.findMany({
                where,
                include: {
                    user: {
                        select: { name: true, email: true, phone: true },
                    },
                    messages: {
                        orderBy: { createdAt: "desc" },
                        take: 1, // Get last message only
                    },
                    _count: {
                        select: { messages: true },
                    },
                },
                orderBy: [
                    { isComplaint: "desc" },
                    { updatedAt: "desc" },
                ],
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.chatSession.count({ where }),
        ]);

        // Get stats
        const stats = await prisma.chatSession.groupBy({
            by: ["status"],
            _count: true,
        });

        const complaintCount = await prisma.chatSession.count({
            where: { isComplaint: true, status: { in: ["BOT_HANDLING", "HUMAN_NEEDED"] } },
        });

        return NextResponse.json({
            sessions,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
            stats: {
                byStatus: Object.fromEntries(stats.map((s) => [s.status, s._count])),
                complaints: complaintCount,
            },
        });
    } catch (error) {
        console.error("Error fetching sessions:", error);
        return NextResponse.json(
            { error: "Failed to fetch sessions" },
            { status: 500 }
        );
    }
}
