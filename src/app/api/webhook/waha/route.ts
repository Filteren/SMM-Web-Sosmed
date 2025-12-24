import { NextRequest, NextResponse } from "next/server";
import { processIncomingMessage } from "@/lib/chatbot";
import type { WahaWebhookPayload } from "@/lib/waha";

/**
 * Waha Webhook Endpoint
 * Receives incoming WhatsApp messages from Waha
 */
export async function POST(request: NextRequest) {
    try {
        const payload: WahaWebhookPayload = await request.json();
        console.log("[WAHA Webhook] Received event:", payload.event);

        // Only process incoming messages (not from self)
        if (payload.event !== "message" && payload.event !== "message.any") {
            console.log("[WAHA Webhook] Ignored - not a message event");
            return NextResponse.json({ status: "ignored", reason: "not a message event" });
        }

        const message = payload.payload;

        // Log full payload for debugging
        console.log("[WAHA Webhook] Full payload:", JSON.stringify(message, null, 2));
        console.log("[WAHA Webhook] Message from:", message.from, "fromMe:", message.fromMe, "type:", message.type);

        // Ignore messages from self
        if (message.fromMe) {
            console.log("[WAHA Webhook] Ignored - message from self");
            return NextResponse.json({ status: "ignored", reason: "message from self" });
        }

        // Check if message has text content (handles different WAHA versions)
        // Some versions use "chat", others use undefined but have body/text
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const msg = message as any;
        const messageText = msg.body || msg.text || msg._data?.body;
        const isTextMessage = message.type === "chat" || (messageText && typeof messageText === "string");

        if (!isTextMessage || !messageText) {
            console.log("[WAHA Webhook] Ignored - not text message, type:", message.type, "has body:", !!message.body);
            return NextResponse.json({ status: "ignored", reason: "not a text message" });
        }

        // Extract phone number for database lookups (without @ suffix)
        const phone = message.from
            .replace("@c.us", "")
            .replace("@s.whatsapp.net", "")
            .replace(/@lid$/, ""); // Handle linked device format

        // Keep original chatId for reply (with @lid or @c.us suffix)
        const chatId = message.from;
        console.log("[WAHA Webhook] Processing message from phone:", phone, "chatId:", chatId, "content:", messageText.substring(0, 50));

        // Process the message - pass chatId for reply
        const result = await processIncomingMessage(phone, messageText, undefined, chatId);
        console.log("[WAHA Webhook] Process result:", result.intent, "response length:", result.response?.length);

        return NextResponse.json({
            status: "processed",
            sessionId: result.sessionId,
            intent: result.intent,
            isNewSession: result.isNewSession,
        });
    } catch (error) {
        console.error("[WAHA Webhook] Error:", error);
        return NextResponse.json(
            { error: "Failed to process webhook" },
            { status: 500 }
        );
    }
}

/**
 * GET endpoint for webhook verification (if needed)
 */
export async function GET() {
    return NextResponse.json({
        status: "ok",
        message: "Waha webhook endpoint is active",
        timestamp: new Date().toISOString(),
    });
}
