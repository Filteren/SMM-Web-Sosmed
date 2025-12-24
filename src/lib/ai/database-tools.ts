import prisma from "@/lib/prisma";

/**
 * Database Tools for AI Chatbot
 * Functions to query dynamic data from database
 */

export interface ServiceInfo {
    id: number;
    name: string;
    platform: string;
    category: string;
    price: number; // rateJual in IDR
    minOrder: number;
    maxOrder: number;
    refill: boolean;
    description?: string;
}

export interface OrderInfo {
    id: string;
    serviceId: number;
    serviceName: string;
    platform: string;
    quantity: number;
    target: string;
    status: string;
    startCount: number | null;
    remains: number | null;
    totalPrice: number;
    createdAt: Date;
}

// ==================== SERVICE TOOLS (Widget + WhatsApp) ====================

/**
 * Get list of active services with optional filters
 */
export async function getServices(options?: {
    platform?: string;
    category?: string;
    search?: string;
    limit?: number;
}): Promise<ServiceInfo[]> {
    const { platform, category, search, limit = 10 } = options || {};

    try {
        const where: Record<string, unknown> = { isActive: true };

        if (platform) {
            where.platform = { equals: platform, mode: "insensitive" };
        }
        if (category) {
            where.category = { contains: category, mode: "insensitive" };
        }
        if (search) {
            where.OR = [
                { name: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
            ];
        }

        const services = await prisma.service.findMany({
            where,
            orderBy: { rateJual: "asc" },
            take: limit,
            select: {
                id: true,
                name: true,
                platform: true,
                category: true,
                rateJual: true,
                minOrder: true,
                maxOrder: true,
                refill: true,
                description: true,
            },
        });

        return services.map((s) => ({
            id: s.id,
            name: s.name,
            platform: s.platform,
            category: s.category,
            price: Number(s.rateJual),
            minOrder: s.minOrder,
            maxOrder: s.maxOrder,
            refill: s.refill,
            description: s.description || undefined,
        }));
    } catch (error) {
        console.error("[DB Tools] Error fetching services:", error);
        return [];
    }
}

/**
 * Get cheapest services per platform
 */
export async function getCheapestServices(options?: {
    platform?: string;
    limit?: number;
}): Promise<ServiceInfo[]> {
    const { platform, limit = 5 } = options || {};

    try {
        const where: Record<string, unknown> = { isActive: true };
        if (platform) {
            where.platform = { equals: platform, mode: "insensitive" };
        }

        const services = await prisma.service.findMany({
            where,
            orderBy: { rateJual: "asc" },
            take: limit,
            select: {
                id: true,
                name: true,
                platform: true,
                category: true,
                rateJual: true,
                minOrder: true,
                maxOrder: true,
                refill: true,
                description: true,
            },
        });

        return services.map((s) => ({
            id: s.id,
            name: s.name,
            platform: s.platform,
            category: s.category,
            price: Number(s.rateJual),
            minOrder: s.minOrder,
            maxOrder: s.maxOrder,
            refill: s.refill,
            description: s.description || undefined,
        }));
    } catch (error) {
        console.error("[DB Tools] Error fetching cheapest services:", error);
        return [];
    }
}

/**
 * Get available platforms
 */
export async function getAvailablePlatforms(): Promise<string[]> {
    try {
        const result = await prisma.service.groupBy({
            by: ["platform"],
            where: { isActive: true },
        });
        return result.map((r) => r.platform);
    } catch (error) {
        console.error("[DB Tools] Error fetching platforms:", error);
        return [];
    }
}

/**
 * Build service context for AI prompt
 */
export function buildServiceContext(services: ServiceInfo[]): string {
    if (services.length === 0) return "";

    let context = `\n\n## DATA LAYANAN:
Tampilkan daftar layanan berikut dengan FORMAT RAPI (numbered list):\n`;

    // Group by platform
    const byPlatform: Record<string, ServiceInfo[]> = {};
    services.forEach((s) => {
        if (!byPlatform[s.platform]) byPlatform[s.platform] = [];
        byPlatform[s.platform].push(s);
    });

    let num = 1;
    for (const [platform, platformServices] of Object.entries(byPlatform)) {
        context += `\n${platform}:\n`;
        platformServices.forEach((s) => {
            const priceFormatted = `Rp ${s.price.toLocaleString("id-ID")}`;
            const refillNote = s.refill ? " [Refill]" : "";
            context += `${num}. ${s.name} - ${priceFormatted}/pcs (min: ${s.minOrder})${refillNote}\n`;
            num++;
        });
    }

    context += `\nSampaikan daftar di atas dengan jelas kepada customer.`;

    return context;
}

// ==================== ORDER TOOLS (WhatsApp Only) ====================

/**
 * Get order status by order ID (requires phone verification)
 */
export async function getOrderStatus(
    orderId: string,
    userPhone?: string
): Promise<OrderInfo | null> {
    try {
        const order = await prisma.order.findFirst({
            where: {
                id: orderId,
                ...(userPhone && { user: { phone: userPhone } }),
            },
            include: {
                service: {
                    select: { name: true, platform: true },
                },
            },
        });

        if (!order) return null;

        return {
            id: order.id,
            serviceId: order.serviceId,
            serviceName: order.service.name,
            platform: order.service.platform,
            quantity: order.quantity,
            target: order.target,
            status: order.status,
            startCount: order.startCount,
            remains: order.remains,
            totalPrice: Number(order.priceSell),
            createdAt: order.createdAt,
        };
    } catch (error) {
        console.error("[DB Tools] Error fetching order:", error);
        return null;
    }
}

/**
 * Get user's recent orders by phone number
 */
export async function getUserOrders(
    phone: string,
    limit: number = 5
): Promise<OrderInfo[]> {
    try {
        // Normalize phone number
        const normalizedPhone = phone.replace(/\D/g, "");
        const phoneVariants = [
            normalizedPhone,
            `+${normalizedPhone}`,
            normalizedPhone.replace(/^62/, "0"),
            normalizedPhone.replace(/^0/, "62"),
            `62${normalizedPhone}`,
        ];

        console.log("[DB Tools] getUserOrders - phone:", phone);
        console.log("[DB Tools] getUserOrders - phoneVariants:", phoneVariants);

        const orders = await prisma.order.findMany({
            where: {
                user: {
                    phone: { in: phoneVariants },
                },
            },
            orderBy: { createdAt: "desc" },
            take: limit,
            include: {
                service: {
                    select: { name: true, platform: true },
                },
            },
        });

        console.log("[DB Tools] getUserOrders - found orders:", orders.length);

        return orders.map((o) => ({
            id: o.id,
            serviceId: o.serviceId,
            serviceName: o.service.name,
            platform: o.service.platform,
            quantity: o.quantity,
            target: o.target,
            status: o.status,
            startCount: o.startCount,
            remains: o.remains,
            totalPrice: Number(o.priceSell),
            createdAt: o.createdAt,
        }));
    } catch (error) {
        console.error("[DB Tools] Error fetching user orders:", error);
        return [];
    }
}

/**
 * Build order context for AI prompt (WhatsApp)
 */
export function buildOrderContextForAI(orders: OrderInfo[]): string {
    if (orders.length === 0) return "";

    let context = "\n\n## Riwayat Order Customer:\n";

    orders.forEach((o, i) => {
        const statusEmoji = getStatusEmoji(o.status);
        context += `\n**${i + 1}. ${o.id}** ${statusEmoji}\n`;
        context += `   - Layanan: ${o.serviceName} (${o.platform})\n`;
        context += `   - Qty: ${o.quantity} | Target: ${o.target}\n`;
        context += `   - Status: ${o.status}\n`;
        context += `   - Tanggal: ${o.createdAt.toLocaleDateString("id-ID")}\n`;
    });

    return context;
}

function getStatusEmoji(status: string): string {
    const emojis: Record<string, string> = {
        PENDING: "⏳",
        PROCESSING: "🔄",
        IN_PROGRESS: "▶️",
        COMPLETED: "✅",
        PARTIAL: "⚠️",
        CANCELLED: "❌",
        REFUNDED: "💰",
        ERROR: "🚫",
    };
    return emojis[status] || "📦";
}

// ==================== INTENT DETECTION ====================

/**
 * Detect if user is asking about services/prices
 * Now accepts optional conversation history to extract platform context
 */
export function detectServiceIntent(
    message: string,
    conversationHistory?: string[]
): {
    isServiceQuery: boolean;
    platform?: string;
    category?: string;
    isCheapest: boolean;
} {
    const lowerMessage = message.toLowerCase();

    // Platform detection
    const platforms: Record<string, string[]> = {
        Instagram: ["instagram", "ig", "insta"],
        TikTok: ["tiktok", "tik tok", "tt"],
        YouTube: ["youtube", "yt", "yutub"],
        Facebook: ["facebook", "fb"],
        Twitter: ["twitter", "x", "twit"],
        Telegram: ["telegram", "tele", "tg"],
    };

    // First, try to detect platform from current message
    let detectedPlatform: string | undefined;
    for (const [platform, keywords] of Object.entries(platforms)) {
        if (keywords.some((kw) => lowerMessage.includes(kw))) {
            detectedPlatform = platform;
            break;
        }
    }

    // If no platform in current message, check conversation history (last 5 messages)
    if (!detectedPlatform && conversationHistory && conversationHistory.length > 0) {
        const recentHistory = conversationHistory.slice(-5).join(" ").toLowerCase();
        for (const [platform, keywords] of Object.entries(platforms)) {
            if (keywords.some((kw) => recentHistory.includes(kw))) {
                detectedPlatform = platform;
                console.log("[DB Tools] Platform from context:", platform);
                break;
            }
        }
    }

    // Category detection
    const categories: Record<string, string[]> = {
        Followers: ["follower", "followers", "pengikut"],
        Likes: ["like", "likes", "suka"],
        Views: ["view", "views", "tayangan"],
        Comments: ["comment", "comments", "komentar"],
        Shares: ["share", "shares", "bagikan"],
    };

    let detectedCategory: string | undefined;
    for (const [category, keywords] of Object.entries(categories)) {
        if (keywords.some((kw) => lowerMessage.includes(kw))) {
            detectedCategory = category;
            break;
        }
    }

    // Service query indicators
    const serviceKeywords = [
        "layanan", "service", "harga", "price", "berapa",
        "list", "daftar", "tersedia", "ada", "jual",
        "follower", "like", "view", "comment", "murah", "termurah",
        "iya", "ya", "yg", "yang", "mau", "kasih", "tampilkan", "lihat"
    ];

    const isServiceQuery = serviceKeywords.some((kw) => lowerMessage.includes(kw));
    const isCheapest = ["murah", "termurah", "cheapest", "paling murah"].some((kw) => lowerMessage.includes(kw));

    return {
        isServiceQuery,
        platform: detectedPlatform,
        category: detectedCategory,
        isCheapest,
    };
}

/**
 * Detect if message is a complaint
 */
export function detectComplaintIntent(message: string): boolean {
    const complaintKeywords = [
        "komplain", "complaint", "refund", "turun", "drop",
        "gak jalan", "tidak jalan", "error", "gagal", "masalah",
        "pending lama", "tidak masuk", "belum masuk", "cancel",
        "uang kembali", "money back"
    ];

    return complaintKeywords.some((kw) => message.toLowerCase().includes(kw));
}
