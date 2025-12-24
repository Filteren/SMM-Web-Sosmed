import { NextRequest, NextResponse } from "next/server";
import { processPendingReminders, getReminderStats } from "@/lib/chatbot";

/**
 * Cron job endpoint to process pending payment reminders
 * Should be called every minute by an external cron service
 * 
 * Example cron setup (vercel.json):
 * {
 *   "crons": [{
 *     "path": "/api/cron/reminders",
 *     "schedule": "* * * * *"
 *   }]
 * }
 */
export async function GET(request: NextRequest) {
    // Verify cron secret (optional but recommended)
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const sentCount = await processPendingReminders();
        const stats = await getReminderStats();

        return NextResponse.json({
            status: "ok",
            sentCount,
            stats,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error("Cron error:", error);
        return NextResponse.json(
            { error: "Failed to process reminders" },
            { status: 500 }
        );
    }
}

/**
 * Manual trigger for testing
 */
export async function POST(request: NextRequest) {
    // Require admin authentication for manual trigger
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const sentCount = await processPendingReminders();
        const stats = await getReminderStats();

        return NextResponse.json({
            status: "ok",
            sentCount,
            stats,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error("Manual trigger error:", error);
        return NextResponse.json(
            { error: "Failed to process reminders" },
            { status: 500 }
        );
    }
}
