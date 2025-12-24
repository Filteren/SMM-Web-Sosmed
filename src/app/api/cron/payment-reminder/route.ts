import { NextRequest, NextResponse } from "next/server";
import { processPaymentReminders } from "@/lib/chatbot/payment-reminder";

// Cron job secret for security (set in .env)
const CRON_SECRET = process.env.CRON_SECRET;

/**
 * Payment Reminder Cron Endpoint
 * 
 * Can be triggered by:
 * 1. External cron service (e.g., cron-job.org, Vercel Cron)
 * 2. Manual button in dashboard
 * 
 * Usage: POST /api/cron/payment-reminder
 * Header: x-cron-secret: YOUR_SECRET (optional, for security)
 */
export async function POST(request: NextRequest) {
    try {
        // Optional: Verify cron secret
        if (CRON_SECRET) {
            const providedSecret = request.headers.get("x-cron-secret");
            if (providedSecret !== CRON_SECRET) {
                console.log("[Payment Reminder Cron] Invalid secret provided");
                return NextResponse.json(
                    { error: "Unauthorized" },
                    { status: 401 }
                );
            }
        }

        console.log("[Payment Reminder Cron] Starting payment reminder check...");

        const result = await processPaymentReminders();

        return NextResponse.json({
            success: true,
            message: `Processed ${result.sent + result.failed + result.skipped} orders`,
            sent: result.sent,
            failed: result.failed,
            skipped: result.skipped,
            details: result.details,
            timestamp: new Date().toISOString(),
        });

    } catch (error) {
        console.error("[Payment Reminder Cron] Error:", error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        );
    }
}

/**
 * GET endpoint for status check
 */
export async function GET() {
    return NextResponse.json({
        status: "ok",
        endpoint: "Payment Reminder Cron",
        description: "POST to this endpoint to trigger payment reminders",
        timestamp: new Date().toISOString(),
    });
}
