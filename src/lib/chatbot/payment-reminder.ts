import prisma from "@/lib/prisma";
import { waha } from "@/lib/waha";

interface ReminderResult {
    sent: number;
    failed: number;
    skipped: number;
    details: Array<{
        orderId: string;
        phone: string;
        status: "sent" | "failed" | "skipped";
        reason?: string;
    }>;
}

/**
 * Get reminder settings including intervals and custom templates
 */
interface ReminderSettings {
    intervals: number[];
    templates: {
        reminder1: string | null;
        reminder2: string | null;
        reminder3: string | null;
        paymentSuccess: string | null;
    };
}

async function getReminderSettings(): Promise<ReminderSettings> {
    const settings = await prisma.chatbotSettings.findFirst({
        select: {
            reminderIntervals: true,
            reminderTemplate1: true,
            reminderTemplate2: true,
            reminderTemplate3: true,
            paymentSuccessTemplate: true,
        },
    });

    let intervals = [15, 60, 360]; // Default: 15min, 1hr, 6hr

    if (settings?.reminderIntervals) {
        try {
            const parsed = JSON.parse(settings.reminderIntervals as string);
            if (Array.isArray(parsed) && parsed.length > 0) {
                intervals = parsed;
            }
        } catch {
            console.log("[Payment Reminder] Invalid reminderIntervals format, using default");
        }
    }

    return {
        intervals,
        templates: {
            reminder1: settings?.reminderTemplate1 || null,
            reminder2: settings?.reminderTemplate2 || null,
            reminder3: settings?.reminderTemplate3 || null,
            paymentSuccess: settings?.paymentSuccessTemplate || null,
        },
    };
}

/**
 * Replace template variables with actual values
 */
interface TemplateVariables {
    orderId: string;
    serviceName: string;
    amount: number;
    paymentLink: string;
    customerName?: string;
    target?: string;
    quantity?: number;
    platform?: string;
    date?: Date;
}

function replaceTemplateVariables(template: string, vars: TemplateVariables): string {
    const formattedAmount = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(vars.amount);

    const dateObj = vars.date || new Date();
    const formattedDate = new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    }).format(dateObj);

    const formattedTime = new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit"
    }).format(dateObj);

    const dayName = new Intl.DateTimeFormat("id-ID", { weekday: "long" }).format(dateObj);
    const monthName = new Intl.DateTimeFormat("id-ID", { month: "long" }).format(dateObj);
    const year = dateObj.getFullYear().toString();

    return template
        // Legacy names (backward compatibility)
        .replace(/\{\{order_id\}\}/g, vars.orderId)
        .replace(/\{\{service_name\}\}/g, vars.serviceName)
        .replace(/\{\{amount\}\}/g, formattedAmount)
        .replace(/\{\{payment_link\}\}/g, vars.paymentLink)
        .replace(/\{\{customer_name\}\}/g, vars.customerName || "Customer")
        .replace(/\{\{target\}\}/g, vars.target || "-")
        .replace(/\{\{quantity\}\}/g, String(vars.quantity || 0))
        .replace(/\{\{platform\}\}/g, vars.platform || "-")
        .replace(/\{\{date\}\}/g, formattedDate)
        // Unified Indonesian names
        .replace(/\{\{nama_customer\}\}/g, vars.customerName || "Customer")
        .replace(/\{\{nama_layanan\}\}/g, vars.serviceName)
        .replace(/\{\{harga\}\}/g, formattedAmount)
        .replace(/\{\{link_bayar\}\}/g, vars.paymentLink)
        .replace(/\{\{jumlah\}\}/g, String(vars.quantity || 0))
        .replace(/\{\{tanggal\}\}/g, formattedDate)
        .replace(/\{\{waktu\}\}/g, formattedTime)
        .replace(/\{\{hari\}\}/g, dayName)
        .replace(/\{\{bulan\}\}/g, monthName)
        .replace(/\{\{tahun\}\}/g, year)
        // Other
        .replace(/\{\{nama_bisnis\}\}/g, "SMM Panel")
        .replace(/\{\{website\}\}/g, process.env.NEXT_PUBLIC_APP_URL || "https://example.com");
}

// Default reminder templates
const DEFAULT_REMINDER_TEMPLATES = [
    // Reminder 1 - Friendly
    `Halo {{customer_name}}! 👋

Pesanan kamu *{{order_id}}* untuk layanan "{{service_name}}" masih menunggu pembayaran.

💰 Total: {{amount}}

Yuk selesaikan pembayaran agar pesanan bisa segera diproses!

🔗 Link Pembayaran:
{{payment_link}}

Butuh bantuan? Balas pesan ini ya! 😊`,

    // Reminder 2 - Urgency
    `Hai {{customer_name}}! 🔔

Jangan sampai terlewat! Pesanan *{{order_id}}* masih menunggu pembayaran.

💰 Total: {{amount}}
📦 Layanan: {{service_name}}

Segera selesaikan pembayaran sebelum invoice expired!

🔗 Bayar Sekarang:
{{payment_link}}`,

    // Reminder 3 - Final
    `⚠️ *Reminder Terakhir*

Halo {{customer_name}}, pesanan *{{order_id}}* akan segera expired jika tidak dibayar.

💰 Total: {{amount}}

Klik link untuk bayar sekarang:
{{payment_link}}

Jika ada kendala, silakan hubungi admin.`,
];

// Default payment success template
const DEFAULT_PAYMENT_SUCCESS_TEMPLATE = `🎉 *Pembayaran Berhasil!*

Terima kasih {{customer_name}}!

Pembayaran untuk order *{{order_id}}* sebesar {{amount}} sudah kami terima.

📦 Layanan: {{service_name}}
🎯 Target: {{target}}
📊 Jumlah: {{quantity}}

Pesanan kamu sedang kami proses! Estimasi selesai dalam 1-24 jam.

Ada pertanyaan? Balas pesan ini ya! 😊`;

/**
 * Build payment reminder message
 */
function buildReminderMessage(
    vars: TemplateVariables,
    reminderNumber: number,
    customTemplates: { reminder1: string | null; reminder2: string | null; reminder3: string | null }
): string {
    const templates = [
        customTemplates.reminder1 || DEFAULT_REMINDER_TEMPLATES[0],
        customTemplates.reminder2 || DEFAULT_REMINDER_TEMPLATES[1],
        customTemplates.reminder3 || DEFAULT_REMINDER_TEMPLATES[2],
    ];

    const index = Math.min(reminderNumber, templates.length) - 1;
    return replaceTemplateVariables(templates[index], vars);
}

/**
 * Get base URL for payment links
 */
function getBaseUrl(): string {
    return process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "https://your-domain.com";
}

/**
 * Process payment reminders for unpaid orders
 */
export async function processPaymentReminders(): Promise<ReminderResult> {
    const result: ReminderResult = {
        sent: 0,
        failed: 0,
        skipped: 0,
        details: [],
    };

    try {
        const reminderSettings = await getReminderSettings();
        const { intervals, templates } = reminderSettings;
        console.log("[Payment Reminder] Using intervals:", intervals, "minutes");

        // Get orders that need reminders
        const now = new Date();

        // Find all unpaid orders
        const unpaidOrders = await prisma.order.findMany({
            where: {
                paymentStatus: "UNPAID",
                reminderCount: { lt: intervals.length }, // Haven't exceeded max reminders
            },
            include: {
                user: {
                    select: { phone: true, name: true },
                },
                service: {
                    select: { name: true, platform: true },
                },
            },
            orderBy: { createdAt: "asc" },
        });

        console.log("[Payment Reminder] Found", unpaidOrders.length, "unpaid orders");

        for (const order of unpaidOrders) {
            const nextReminderIndex = order.reminderCount;

            if (nextReminderIndex >= intervals.length) {
                result.skipped++;
                result.details.push({
                    orderId: order.id,
                    phone: order.user.phone || "unknown",
                    status: "skipped",
                    reason: "Max reminders reached",
                });
                continue;
            }

            const intervalMinutes = intervals[nextReminderIndex];
            const orderAgeMinutes = (now.getTime() - order.createdAt.getTime()) / (1000 * 60);

            // Check if enough time has passed since order creation for this reminder
            const shouldSendReminder = orderAgeMinutes >= intervalMinutes;

            // Also check if enough time since last reminder (at least 10 minutes gap)
            if (order.lastReminderAt) {
                const sinceLastReminder = (now.getTime() - order.lastReminderAt.getTime()) / (1000 * 60);
                if (sinceLastReminder < 10) {
                    result.skipped++;
                    result.details.push({
                        orderId: order.id,
                        phone: order.user.phone || "unknown",
                        status: "skipped",
                        reason: "Too soon since last reminder",
                    });
                    continue;
                }
            }

            if (!shouldSendReminder) {
                result.skipped++;
                result.details.push({
                    orderId: order.id,
                    phone: order.user.phone || "unknown",
                    status: "skipped",
                    reason: `Waiting for ${intervalMinutes}min threshold`,
                });
                continue;
            }

            // Check if user has phone number
            if (!order.user.phone) {
                result.skipped++;
                result.details.push({
                    orderId: order.id,
                    phone: "none",
                    status: "skipped",
                    reason: "No phone number",
                });
                continue;
            }

            // Build and send reminder
            try {
                const baseUrl = getBaseUrl();
                const paymentLink = `${baseUrl}/payment/${order.id}`;

                const message = buildReminderMessage(
                    {
                        orderId: order.id,
                        serviceName: order.service.name,
                        amount: Number(order.priceSell),
                        paymentLink,
                        customerName: order.user.name || undefined,
                        target: order.target || undefined,
                        quantity: order.quantity,
                        platform: order.service.platform || undefined,
                        date: order.createdAt,
                    },
                    nextReminderIndex + 1,
                    templates
                );

                console.log("[Payment Reminder] Sending reminder", nextReminderIndex + 1, "to", order.user.phone, "for order", order.id);

                await waha.sendMessage(order.user.phone, message);

                // Update order reminder tracking
                await prisma.order.update({
                    where: { id: order.id },
                    data: {
                        reminderCount: nextReminderIndex + 1,
                        lastReminderAt: now,
                    },
                });

                result.sent++;
                result.details.push({
                    orderId: order.id,
                    phone: order.user.phone,
                    status: "sent",
                });

            } catch (error) {
                console.error("[Payment Reminder] Failed to send reminder for order:", order.id, error);
                result.failed++;
                result.details.push({
                    orderId: order.id,
                    phone: order.user.phone || "unknown",
                    status: "failed",
                    reason: error instanceof Error ? error.message : "Unknown error",
                });
            }
        }

    } catch (error) {
        console.error("[Payment Reminder] Process error:", error);
        throw error;
    }

    console.log("[Payment Reminder] Complete - Sent:", result.sent, "Failed:", result.failed, "Skipped:", result.skipped);
    return result;
}

/**
 * Send a single reminder for a specific order (manual trigger)
 */
export async function sendOrderReminder(orderId: string): Promise<{ success: boolean; message: string }> {
    try {
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                user: { select: { phone: true, name: true } },
                service: { select: { name: true, platform: true } },
            },
        });

        if (!order) {
            return { success: false, message: "Order not found" };
        }

        if (order.paymentStatus !== "UNPAID") {
            return { success: false, message: "Order already paid" };
        }

        if (!order.user.phone) {
            return { success: false, message: "User has no phone number" };
        }

        const reminderSettings = await getReminderSettings();
        const baseUrl = getBaseUrl();
        const paymentLink = `${baseUrl}/payment/${order.id}`;

        const message = buildReminderMessage(
            {
                orderId: order.id,
                serviceName: order.service.name,
                amount: Number(order.priceSell),
                paymentLink,
                customerName: order.user.name || undefined,
                target: order.target || undefined,
                quantity: order.quantity,
                platform: order.service.platform || undefined,
                date: order.createdAt,
            },
            order.reminderCount + 1,
            reminderSettings.templates
        );

        await waha.sendMessage(order.user.phone, message);

        await prisma.order.update({
            where: { id: order.id },
            data: {
                reminderCount: order.reminderCount + 1,
                lastReminderAt: new Date(),
            },
        });

        return { success: true, message: "Reminder sent successfully" };

    } catch (error) {
        console.error("[Payment Reminder] Manual send error:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Failed to send reminder"
        };
    }
}

/**
 * Send payment success notification via WhatsApp
 */
export async function sendPaymentSuccessNotification(orderId: string): Promise<{ success: boolean; message: string }> {
    try {
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                user: { select: { phone: true, name: true } },
                service: { select: { name: true, platform: true } },
            },
        });

        if (!order) {
            return { success: false, message: "Order not found" };
        }

        if (!order.user.phone) {
            return { success: false, message: "User has no phone number" };
        }

        const reminderSettings = await getReminderSettings();
        const template = reminderSettings.templates.paymentSuccess || DEFAULT_PAYMENT_SUCCESS_TEMPLATE;

        const baseUrl = getBaseUrl();
        const paymentLink = `${baseUrl}/payment/${order.id}`;

        const message = replaceTemplateVariables(template, {
            orderId: order.id,
            serviceName: order.service.name,
            amount: Number(order.priceSell),
            paymentLink,
            customerName: order.user.name || undefined,
            target: order.target || undefined,
            quantity: order.quantity,
            platform: order.service.platform || undefined,
            date: order.createdAt,
        });

        // Normalize phone number for consistent matching
        const normalizedPhone = order.user.phone.replace(/\D/g, "");

        // Create or update session with orderId for session continuity
        // This allows linking future user replies to this session
        let session = await prisma.chatSession.findFirst({
            where: {
                orderId: orderId,
                status: { in: ["BOT_HANDLING", "HUMAN_NEEDED"] },
            },
        });

        if (!session) {
            // Create new session for this order
            session = await prisma.chatSession.create({
                data: {
                    userPhone: normalizedPhone,
                    userName: order.user.name,
                    orderId: orderId,
                    status: "BOT_HANDLING",
                    category: "ORDER_UPDATE",
                    type: "WHATSAPP",
                },
            });
            console.log("[Payment Success] Created new session:", session.id, "for order:", orderId);
        } else {
            // Update existing session
            await prisma.chatSession.update({
                where: { id: session.id },
                data: {
                    userName: order.user.name,
                    userPhone: normalizedPhone,
                },
            });
            console.log("[Payment Success] Updated existing session:", session.id, "for order:", orderId);
        }

        // Save payment success message in session
        await prisma.chatMessage.create({
            data: {
                sessionId: session.id,
                role: "BOT",
                content: message,
            },
        });

        console.log("[Payment Success] Sending success notification to:", order.user.phone, "for order:", orderId);
        await waha.sendMessage(order.user.phone, message);

        return { success: true, message: "Payment success notification sent" };

    } catch (error) {
        console.error("[Payment Success] Notification error:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Failed to send notification"
        };
    }
}
