import prisma from "@/lib/prisma";
import { chat, type AIModel } from "@/lib/ai";
import { waha } from "@/lib/waha";
import { DEFAULT_SYSTEM_PROMPT, buildOrderContext, fillTemplate, ORDER_STATUS_PROMPTS } from "@/lib/ai/prompts";
import { getUserOrders, buildOrderContextForAI, getOrderStatus } from "@/lib/ai/database-tools";
import type { ChatMessage } from "@/lib/ai";

interface ProcessMessageResult {
    sessionId: string;
    response: string;
    intent: string;
    isNewSession: boolean;
}

/**
 * Process incoming WhatsApp message
 */
export async function processIncomingMessage(
    phone: string,
    message: string,
    senderName?: string,
    chatId?: string // Original WhatsApp chatId for reply (e.g., "xxx@lid" or "xxx@c.us")
): Promise<ProcessMessageResult> {
    console.log("=====================================");
    console.log("[WA Processor] Starting processIncomingMessage");
    console.log("[WA Processor] Phone:", phone);
    console.log("[WA Processor] ChatId:", chatId);
    console.log("[WA Processor] Message:", message.substring(0, 100));
    console.log("=====================================");

    // Detect if incoming phone is LID format (WhatsApp Web/linked device)
    // LID format typically starts with 9 and is longer than normal phone numbers
    const isLidFormat = phone.length > 12 && phone.startsWith("9");

    // Get or create chat session - try multiple matching strategies
    let session = await prisma.chatSession.findFirst({
        where: {
            OR: [
                { userPhone: phone },
                ...(chatId ? [{ userChatId: chatId }] : []),
            ],
            status: { in: ["BOT_HANDLING", "HUMAN_NEEDED"] },
        },
        include: {
            messages: {
                orderBy: { createdAt: "asc" },
                take: 20, // Last 20 messages for context
            },
        },
    });

    // For LID format: Special handling to link LID with existing sessions
    if (isLidFormat) {
        console.log("[WA Processor] LID format detected:", phone);

        if (!session) {
            // Strategy 1: Check if user mentions specific invoice ID in message
            const invoiceMatch = message.match(/INV-[\w\d-]+/i);
            if (invoiceMatch) {
                const mentionedOrderId = invoiceMatch[0].toUpperCase();
                console.log("[WA Processor] User mentioned invoice:", mentionedOrderId);

                // Find session with this specific order
                const orderSession = await prisma.chatSession.findFirst({
                    where: {
                        orderId: mentionedOrderId,
                        status: { in: ["BOT_HANDLING", "HUMAN_NEEDED"] },
                    },
                    include: {
                        messages: { orderBy: { createdAt: "asc" }, take: 20 },
                    },
                });

                if (orderSession) {
                    session = await prisma.chatSession.update({
                        where: { id: orderSession.id },
                        data: { userChatId: chatId },
                        include: {
                            messages: { orderBy: { createdAt: "asc" }, take: 20 },
                        },
                    });
                    console.log("[WA Processor] Linked LID via invoice mention:", session.id);
                }
            }

            // Strategy 2: Only for VERY recent orders (5 minutes) - likely immediate follow-up
            if (!session) {
                console.log("[WA Processor] Searching for very recent orderId-based sessions (5 min)...");

                const recentSession = await prisma.chatSession.findFirst({
                    where: {
                        orderId: { not: null },
                        status: { in: ["BOT_HANDLING", "HUMAN_NEEDED"] },
                        updatedAt: { gte: new Date(Date.now() - 5 * 60 * 1000) }, // Only 5 minutes!
                    },
                    orderBy: { updatedAt: "desc" },
                    include: {
                        messages: { orderBy: { createdAt: "asc" }, take: 20 },
                    },
                });

                if (recentSession) {
                    session = await prisma.chatSession.update({
                        where: { id: recentSession.id },
                        data: { userChatId: chatId },
                        include: {
                            messages: { orderBy: { createdAt: "asc" }, take: 20 },
                        },
                    });
                    console.log("[WA Processor] Linked LID to recent session:", session.id, "orderId:", session.orderId);
                }
            }
        } else if (session.userChatId && session.userChatId !== chatId) {
            // Session found but with different chatId (user switched from mobile to WA Web)
            // Update the chatId to the new LID for future matching
            console.log("[WA Processor] Session found, updating chatId from", session.userChatId, "to LID:", chatId);
            await prisma.chatSession.update({
                where: { id: session.id },
                data: { userChatId: chatId },
            });
        }
    }

    console.log("[WA Processor] Session resolved:", session?.id, "orderId:", session?.orderId, "status:", session?.status);

    const isNewSession = !session;

    if (!session) {
        // Create new session
        session = await prisma.chatSession.create({
            data: {
                userPhone: phone,
                userChatId: chatId,
                userName: senderName,
                status: "BOT_HANDLING",
                category: "GENERAL",
                type: "WHATSAPP",
            },
            include: {
                messages: true,
            },
        });
        console.log("[WA Processor] Created new session:", session.id);
    } else if (chatId && !session.userChatId) {
        // Update existing session with chatId if not set
        await prisma.chatSession.update({
            where: { id: session.id },
            data: { userChatId: chatId },
        });
        console.log("[WA Processor] Updated session with chatId:", session.id);
    }

    // Check if user mentions invoice in message - link session to that order
    const invoiceMatch = message.match(/INV-[\w\d-]+/i);
    if (invoiceMatch && !session.orderId) {
        const mentionedOrderId = invoiceMatch[0].toUpperCase();
        console.log("[WA Processor] User mentioned invoice:", mentionedOrderId, "- checking if valid...");

        // Verify the order exists
        const order = await prisma.order.findUnique({
            where: { id: mentionedOrderId },
        });

        if (order) {
            // Update session with orderId
            await prisma.chatSession.update({
                where: { id: session.id },
                data: { orderId: mentionedOrderId },
            });
            session.orderId = mentionedOrderId;
            console.log("[WA Processor] Linked session to order:", mentionedOrderId);
        } else {
            console.log("[WA Processor] Invoice mentioned but not found in database:", mentionedOrderId);
        }
    }

    // Save user message
    await prisma.chatMessage.create({
        data: {
            sessionId: session.id,
            role: "USER",
            content: message,
        },
    });

    // Check if session is taken over by admin
    if (session.takenByAdmin) {
        // Don't process with AI, just save the message
        return {
            sessionId: session.id,
            response: "",
            intent: "ADMIN_HANDLING",
            isNewSession,
        };
    }

    // Detect intent and get context
    const { intent, orderContext } = await detectIntent(phone, message);

    // Get chatbot settings for whatsapp-specific prompt
    const settings = await prisma.chatbotSettings.findFirst({
        select: {
            whatsappSystemPrompt: true,
            personality: true,
            includeEmoji: true,
        },
    });

    // Build AI context with WhatsApp-specific prompt
    let systemPrompt = settings?.whatsappSystemPrompt || DEFAULT_SYSTEM_PROMPT;

    // Add WhatsApp-specific instructions
    systemPrompt += `\n\n## Mode: WhatsApp Support (Post-Sales)
Kamu memiliki akses ke data order customer. Gunakan informasi ini untuk membantu dengan:
- Menjawab pertanyaan status order
- Menangani komplain dengan empati
- Memberikan info invoice/pembayaran
Customer menghubungi via WhatsApp: ${phone}`;

    // Add order context from detectIntent
    if (orderContext) {
        systemPrompt += "\n\n" + orderContext;
    }

    // Get user's recent orders and add to context
    let userOrders = await getUserOrders(phone, 5);

    // Fallback: If no orders found by phone (LID issue), try to get order from session
    if (userOrders.length === 0 && session.orderId) {
        console.log("[WA Processor] Phone lookup failed, trying session orderId:", session.orderId);
        const sessionOrder = await getOrderStatus(session.orderId);
        if (sessionOrder) {
            userOrders = [sessionOrder];
            console.log("[WA Processor] Found order via session orderId:", session.orderId);
        }
    }

    if (userOrders.length > 0) {
        systemPrompt += buildOrderContextForAI(userOrders);
        console.log("[WA Processor] Found", userOrders.length, "orders for context");
    } else {
        // IMPORTANT: Add instruction to ask for invoice when no orders found
        // This is especially important for LID format where we can't identify the user
        if (isLidFormat) {
            systemPrompt += `\n\n## PENTING - USER BELUM TERIDENTIFIKASI:
⚠️ User menghubungi dari device yang belum terdaftar.
- SELALU minta user sebutkan **ID Invoice** mereka terlebih dahulu
- Format invoice: INV-XXXXXXXX-XXXXX (contoh: INV-20251221-ABCDE)
- Jika user belum punya invoice, mungkin belum melakukan order
- JANGAN jawab pertanyaan tentang order sebelum user memberikan invoice yang valid
- Setelah dapat invoice, kamu bisa bantu cek status order

Contoh respons:
"Halo! Untuk membantu Anda, mohon sebutkan **ID Invoice** pesanan Anda. Anda bisa menemukan ID Invoice di halaman pembayaran atau pesan konfirmasi yang Anda terima sebelumnya. Formatnya seperti: INV-20251221-XXXXX"`;
            console.log("[WA Processor] LID format - asking for invoice first");
        } else {
            systemPrompt += `\n\n## PENTING - TIDAK ADA ORDER:
⚠️ Tidak ditemukan order untuk nomor ini.
- JANGAN mengarang invoice ID
- Minta user sebutkan ID invoice jika tanya tentang order
- Format invoice yang valid: INV-XXXXXXXX-XXXXX`;
            console.log("[WA Processor] No orders found - anti-hallucination enabled");
        }
    }

    // Build conversation history for AI
    let conversationHistory: ChatMessage[] = session.messages.map((msg) => ({
        role: msg.role === "USER" ? "user" : "assistant",
        content: msg.content,
    }));

    // Gemini API requires first message to be from user role
    // Filter out leading assistant messages (e.g., payment success notification)
    while (conversationHistory.length > 0 && conversationHistory[0].role === "assistant") {
        conversationHistory.shift();
    }

    // Add current message
    conversationHistory.push({
        role: "user",
        content: message,
    });

    // Get AI response
    const aiModel = (session.aiModel || "gemini-2.0-flash") as AIModel;
    console.log("[WA Processor] Calling AI with model:", aiModel);
    console.log("[WA Processor] System prompt length:", systemPrompt.length);
    console.log("[WA Processor] Conversation history:", conversationHistory.length, "messages");

    const response = await chat(aiModel, conversationHistory, systemPrompt);
    console.log("[WA Processor] AI Response received, length:", response?.length || 0);

    // Save bot response
    await prisma.chatMessage.create({
        data: {
            sessionId: session.id,
            role: "BOT",
            content: response,
        },
    });

    // Update session
    await prisma.chatSession.update({
        where: { id: session.id },
        data: {
            lastIntent: intent,
            category: mapIntentToCategory(intent),
            isComplaint: intent === "COMPLAINT",
            updatedAt: new Date(),
        },
    });

    // Send response via WhatsApp
    // Use chatId for reply (preserves @lid format), fallback to phone
    const replyTo = chatId || phone;
    try {
        console.log("[WA Processor] Sending WhatsApp message to:", replyTo);
        const waResult = await waha.sendMessage(replyTo, response);
        console.log("[WA Processor] WhatsApp message sent successfully:", waResult);
    } catch (error) {
        console.error("[WA Processor] Failed to send WhatsApp message:", error);
    }

    return {
        sessionId: session.id,
        response,
        intent,
        isNewSession,
    };
}

/**
 * Detect user intent and get relevant order context
 */
async function detectIntent(
    phone: string,
    message: string
): Promise<{ intent: string; orderContext: string | null }> {
    const lowerMessage = message.toLowerCase();

    // Check for order-related keywords
    const orderKeywords = ["order", "pesanan", "invoice", "inv-", "status", "sudah", "kapan", "selesai"];
    const paymentKeywords = ["bayar", "payment", "transfer", "qris", "bank", "sudah bayar"];
    const complaintKeywords = ["komplain", "refund", "kembalikan", "tidak jalan", "error", "gagal", "marah", "kecewa"];
    const priceKeywords = ["harga", "price", "berapa", "tarif", "rate", "murah"];

    let intent = "GENERAL";

    if (complaintKeywords.some((k) => lowerMessage.includes(k))) {
        intent = "COMPLAINT";
    } else if (orderKeywords.some((k) => lowerMessage.includes(k))) {
        intent = "ORDER_INQUIRY";
    } else if (paymentKeywords.some((k) => lowerMessage.includes(k))) {
        intent = "PAYMENT_INQUIRY";
    } else if (priceKeywords.some((k) => lowerMessage.includes(k))) {
        intent = "PRICE_INQUIRY";
    }

    // Try to find related order
    let orderContext: string | null = null;

    // Extract invoice ID if mentioned - more flexible patterns
    // Matches: INV-xxx, INV xxx, inv-xxx, invoice xxx, etc
    const invoicePatterns = [
        /INV[-_\s]?(\d{8}[-_]?[\w\d]+)/i,  // INV-20251220-xxx or INV 20251220-xxx
        /invoice[-_:\s]+(\d+[-_]?[\w\d]+)/i, // invoice: xxx or invoice xxx
    ];

    let invoiceId: string | null = null;
    for (const pattern of invoicePatterns) {
        const match = message.match(pattern);
        if (match) {
            // Normalize to INV-xxx format
            invoiceId = `INV-${match[1].replace(/\s/g, "-")}`.toUpperCase();
            break;
        }
    }

    // Also try direct match for exact INV-xxx format
    const directMatch = message.match(/INV-[\w\d-]+/i);
    if (directMatch && !invoiceId) {
        invoiceId = directMatch[0].toUpperCase();
    }

    console.log("[detectIntent] Looking for invoice:", invoiceId, "from message:", message.substring(0, 50));

    if (invoiceId) {
        const order = await prisma.order.findFirst({
            where: { id: invoiceId },
            include: { service: true },
        });

        console.log("[detectIntent] Order found:", order?.id, "status:", order?.status);

        if (order) {
            orderContext = buildOrderContext({
                invoiceId: order.id,
                serviceName: order.service.name,
                platform: order.service.platform,
                target: order.target,
                quantity: order.quantity,
                price: Number(order.priceSell),
                status: order.status,
                paymentStatus: order.paymentStatus,
                createdAt: order.createdAt,
            });
        }
    }

    // If no invoice mentioned, try to find recent order by phone
    // Note: Skip if phone is in LID format (not a real phone number)
    if (!orderContext && phone.length <= 15 && !phone.startsWith("9")) {
        // Find user by phone (try multiple formats)
        const phoneVariants = [
            phone,
            phone.replace(/^62/, "0"),
            phone.replace(/^0/, "62"),
            `62${phone}`,
        ];

        const user = await prisma.user.findFirst({
            where: {
                OR: phoneVariants.map(p => ({ phone: { contains: p } }))
            },
        });

        if (user) {
            const recentOrder = await prisma.order.findFirst({
                where: { userId: user.id },
                orderBy: { createdAt: "desc" },
                include: { service: true },
            });

            if (recentOrder) {
                orderContext = buildOrderContext({
                    invoiceId: recentOrder.id,
                    serviceName: recentOrder.service.name,
                    platform: recentOrder.service.platform,
                    target: recentOrder.target,
                    quantity: recentOrder.quantity,
                    price: Number(recentOrder.priceSell),
                    status: recentOrder.status,
                    paymentStatus: recentOrder.paymentStatus,
                    createdAt: recentOrder.createdAt,
                });
            }
        }
    }

    return { intent, orderContext };
}

/**
 * Map intent to chat category
 */
function mapIntentToCategory(intent: string): "ORDER_INQUIRY" | "PAYMENT_REMINDER" | "ORDER_UPDATE" | "COMPLAINT" | "PRE_SALES" | "GENERAL" {
    switch (intent) {
        case "ORDER_INQUIRY":
            return "ORDER_INQUIRY";
        case "PAYMENT_INQUIRY":
            return "PAYMENT_REMINDER";
        case "COMPLAINT":
            return "COMPLAINT";
        case "PRICE_INQUIRY":
            return "PRE_SALES";
        default:
            return "GENERAL";
    }
}

/**
 * Send order status notification
 */
export async function sendOrderNotification(
    orderId: string,
    type: "paymentConfirmed" | "orderInProgress" | "orderCompleted" | "orderPartial" | "orderError"
): Promise<void> {
    const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
            service: true,
            user: true,
        },
    });

    if (!order || !order.user?.phone) return;

    const template = ORDER_STATUS_PROMPTS[type];
    const message = fillTemplate(template, {
        name: order.buyerName || order.user.name || "Customer",
        invoiceId: order.id,
        serviceName: order.service.name,
        target: order.target,
        quantity: order.quantity,
        delivered: order.quantity - (order.remains || 0),
        remains: order.remains || 0,
        progress: order.remains ? Math.round(((order.quantity - order.remains) / order.quantity) * 100) : 0,
        websiteUrl: process.env.NEXT_PUBLIC_APP_URL || "https://nextgensmm.com",
    });

    try {
        await waha.sendMessage(order.user.phone, message);

        // Log the notification in chat session
        let session = await prisma.chatSession.findFirst({
            where: {
                userPhone: order.user.phone,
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
                    category: "ORDER_UPDATE",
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

        // If order is completed, close the session
        if (type === "orderCompleted") {
            await prisma.chatSession.update({
                where: { id: session.id },
                data: {
                    status: "CLOSED",
                    closedAt: new Date(),
                },
            });
        }
    } catch (error) {
        console.error("Failed to send order notification:", error);
    }
}

/**
 * Close a chat session
 */
export async function closeSession(sessionId: string): Promise<void> {
    await prisma.chatSession.update({
        where: { id: sessionId },
        data: {
            status: "CLOSED",
            closedAt: new Date(),
        },
    });
}

/**
 * Admin takes over a session
 */
export async function takeoverSession(sessionId: string, adminId: string): Promise<void> {
    await prisma.chatSession.update({
        where: { id: sessionId },
        data: {
            status: "HUMAN_NEEDED",
            takenByAdmin: adminId,
        },
    });
}

/**
 * Release session back to bot
 */
export async function releaseSession(sessionId: string): Promise<void> {
    await prisma.chatSession.update({
        where: { id: sessionId },
        data: {
            status: "BOT_HANDLING",
            takenByAdmin: null,
        },
    });
}
