import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

/**
 * GET - Get chat analytics
 */
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const days = parseInt(searchParams.get("days") || "7");

        // Calculate date range
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Get analytics from ChatAnalytics table
        const analytics = await prisma.chatAnalytics.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            orderBy: { date: "asc" },
        });

        // Get real-time stats from ChatSession
        const [totalChats, widgetChats, whatsappChats, botHandled, adminHandled, complaints, messageStats] = await Promise.all([
            prisma.chatSession.count({
                where: { createdAt: { gte: startDate } },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: startDate }, type: "WEBSITE_WIDGET" },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: startDate }, type: "WHATSAPP" },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: startDate }, status: "RESOLVED", takenByAdmin: null },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: startDate }, status: "RESOLVED", takenByAdmin: { not: null } },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: startDate }, isComplaint: true },
            }),
            prisma.chatMessage.count({
                where: { createdAt: { gte: startDate } },
            }),
        ]);

        // Calculate response time (avg time between user message and bot response)
        const sessions = await prisma.chatSession.findMany({
            where: { createdAt: { gte: startDate } },
            include: {
                messages: {
                    orderBy: { createdAt: "asc" },
                    take: 10,
                },
            },
        });

        let totalResponseTime = 0;
        let responseCount = 0;

        sessions.forEach((session) => {
            for (let i = 0; i < session.messages.length - 1; i++) {
                const current = session.messages[i];
                const next = session.messages[i + 1];
                if (current.role === "USER" && (next.role === "BOT" || next.role === "ADMIN")) {
                    const responseTime = new Date(next.createdAt).getTime() - new Date(current.createdAt).getTime();
                    totalResponseTime += responseTime;
                    responseCount++;
                }
            }
        });

        const avgResponseMs = responseCount > 0 ? Math.round(totalResponseTime / responseCount) : 0;

        // Generate daily stats for chart
        const dailyStats = [];
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);

            const dayChats = await prisma.chatSession.count({
                where: {
                    createdAt: { gte: date, lt: nextDate },
                },
            });

            const dayMessages = await prisma.chatMessage.count({
                where: {
                    createdAt: { gte: date, lt: nextDate },
                },
            });

            dailyStats.push({
                date: date.toISOString().split("T")[0],
                chats: dayChats,
                messages: dayMessages,
            });
        }

        return NextResponse.json({
            overview: {
                totalChats,
                totalMessages: messageStats,
                widgetChats,
                whatsappChats,
                botHandled,
                adminHandled,
                complaints,
                avgResponseMs,
                avgResponseSeconds: Math.round(avgResponseMs / 1000),
            },
            dailyStats,
            historicalAnalytics: analytics,
        });
    } catch (error) {
        console.error("Error fetching analytics:", error);
        return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
    }
}

/**
 * POST - Record analytics snapshot (called by cron or when needed)
 */
export async function POST() {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        // Get yesterday's stats
        const [totalChats, totalMessages, botHandled, adminHandled, widgetChats, whatsappChats, resolvedChats, complaints] = await Promise.all([
            prisma.chatSession.count({
                where: { createdAt: { gte: yesterday, lt: today } },
            }),
            prisma.chatMessage.count({
                where: { createdAt: { gte: yesterday, lt: today } },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: yesterday, lt: today }, status: "RESOLVED", takenByAdmin: null },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: yesterday, lt: today }, status: "RESOLVED", takenByAdmin: { not: null } },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: yesterday, lt: today }, type: "WEBSITE_WIDGET" },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: yesterday, lt: today }, type: "WHATSAPP" },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: yesterday, lt: today }, status: "RESOLVED" },
            }),
            prisma.chatSession.count({
                where: { createdAt: { gte: yesterday, lt: today }, isComplaint: true },
            }),
        ]);

        // Upsert analytics record
        await prisma.chatAnalytics.upsert({
            where: { date: yesterday },
            update: {
                totalChats,
                totalMessages,
                botHandled,
                adminHandled,
                widgetChats,
                whatsappChats,
                resolvedChats,
                complaints,
            },
            create: {
                date: yesterday,
                totalChats,
                totalMessages,
                botHandled,
                adminHandled,
                widgetChats,
                whatsappChats,
                resolvedChats,
                complaints,
            },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error recording analytics:", error);
        return NextResponse.json({ error: "Failed to record analytics" }, { status: 500 });
    }
}
