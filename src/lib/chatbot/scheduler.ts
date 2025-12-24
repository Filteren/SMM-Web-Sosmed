import prisma from "@/lib/prisma";
import { waha } from "@/lib/waha";
import { fillTemplate, PAYMENT_REMINDER_PROMPTS } from "@/lib/ai/prompts";

/**
 * Schedule payment reminders for an order
 * Called when a new order is created
 */
export async function schedulePaymentReminders(orderId: string): Promise<void> {
    // Get reminder intervals from settings (default: 15min, 1hr, 6hr)
    const settings = await prisma.chatbotSettings.findUnique({
        where: { id: "main" },
    });

    const intervals = settings?.reminderIntervals
        ? (settings.reminderIntervals as number[])
        : [15, 60, 360]; // Default: 15 minutes, 1 hour, 6 hours

    const now = new Date();

    // Create reminder records
    for (let i = 0; i < intervals.length; i++) {
        const scheduledAt = new Date(now.getTime() + intervals[i] * 60 * 1000);

        await prisma.paymentReminder.create({
            data: {
                orderId,
                sequence: i + 1,
                scheduledAt,
                status: "PENDING",
            },
        });
    }
}

/**
 * Cancel all pending reminders for an order
 * Called when payment is confirmed
 */
export async function cancelPaymentReminders(orderId: string): Promise<void> {
    await prisma.paymentReminder.updateMany({
        where: {
            orderId,
            status: "PENDING",
        },
        data: {
            status: "CANCELLED",
        },
    });
}

/**
 * Process pending payment reminders
 * Should be called by a cron job every minute
 */
export async function processPendingReminders(): Promise<number> {
    const now = new Date();

    // Get all pending reminders that are due
    const reminders = await prisma.paymentReminder.findMany({
        where: {
            status: "PENDING",
            scheduledAt: { lte: now },
        },
        take: 50, // Process max 50 at a time
    });

    let sentCount = 0;

    for (const reminder of reminders) {
        try {
            // Get order details
            const order = await prisma.order.findUnique({
                where: { id: reminder.orderId },
                include: {
                    service: true,
                    user: true,
                },
            });

            // Skip if order not found or already paid
            if (!order || order.paymentStatus === "PAID") {
                await prisma.paymentReminder.update({
                    where: { id: reminder.id },
                    data: { status: "CANCELLED" },
                });
                continue;
            }

            // Skip if no phone number
            if (!order.user?.phone) {
                await prisma.paymentReminder.update({
                    where: { id: reminder.id },
                    data: { status: "CANCELLED" },
                });
                continue;
            }

            // Get the appropriate template
            const templateKey = `reminder${reminder.sequence}` as keyof typeof PAYMENT_REMINDER_PROMPTS;
            const template = PAYMENT_REMINDER_PROMPTS[templateKey] || PAYMENT_REMINDER_PROMPTS.reminder1;

            // Build message
            const message = fillTemplate(template, {
                name: order.buyerName || order.user.name || "Customer",
                invoiceId: order.id,
                serviceName: order.service.name,
                amount: `Rp ${Number(order.priceSell).toLocaleString("id-ID")}`,
                invoiceLink: `${process.env.NEXT_PUBLIC_APP_URL || "https://nextgensmm.com"}/invoice/${order.id}`,
            });

            // Send reminder
            await waha.sendMessage(order.user.phone, message);

            // Log in chat session
            let session = await prisma.chatSession.findFirst({
                where: {
                    userPhone: order.user.phone,
                    orderId: order.id,
                    status: { in: ["BOT_HANDLING", "HUMAN_NEEDED"] },
                },
            });

            if (!session) {
                session = await prisma.chatSession.create({
                    data: {
                        userPhone: order.user.phone,
                        userName: order.buyerName || order.user.name,
                        orderId: order.id,
                        status: "BOT_HANDLING",
                        category: "PAYMENT_REMINDER",
                    },
                });
            }

            await prisma.chatMessage.create({
                data: {
                    sessionId: session.id,
                    role: "BOT",
                    content: message,
                },
            });

            // Update reminder status
            await prisma.paymentReminder.update({
                where: { id: reminder.id },
                data: {
                    status: "SENT",
                    sentAt: new Date(),
                },
            });

            sentCount++;
        } catch (error) {
            console.error(`Failed to send reminder ${reminder.id}:`, error);
        }
    }

    return sentCount;
}

/**
 * Get reminder stats
 */
export async function getReminderStats(): Promise<{
    pending: number;
    sent: number;
    cancelled: number;
}> {
    const [pending, sent, cancelled] = await Promise.all([
        prisma.paymentReminder.count({ where: { status: "PENDING" } }),
        prisma.paymentReminder.count({ where: { status: "SENT" } }),
        prisma.paymentReminder.count({ where: { status: "CANCELLED" } }),
    ]);

    return { pending, sent, cancelled };
}
