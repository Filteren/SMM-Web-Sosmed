import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

const DEFAULT_WIDGET_PROMPT = `Kamu adalah CS AI dari NextGen SMM Panel untuk website widget. Tugasmu adalah membantu calon customer dengan:
1. Menjawab pertanyaan tentang layanan (followers, likes, views, dll)
2. Memberikan informasi harga dan paket
3. Menjelaskan cara order
4. Merekomendasikan layanan yang sesuai kebutuhan

Aturan:
- Gunakan Bahasa Indonesia yang ramah dan casual
- Jawab singkat dan jelas (maksimal 2-3 kalimat)
- Jika kompleks, arahkan ke WhatsApp admin`;

const DEFAULT_WHATSAPP_PROMPT = `Kamu adalah CS AI dari NextGen SMM Panel via WhatsApp. Tugasmu adalah:
1. Membantu customer yang sudah order cek status
2. Menjawab pertanyaan tentang pembayaran
3. Handle komplain dengan baik
4. Memberikan update order

Aturan:
- Gunakan Bahasa Indonesia yang sopan dan profesional
- Jawab dengan lengkap dan informatif
- Jika tidak bisa handle, eskalasi ke admin`;

/**
 * GET - Get chatbot settings
 */
export async function GET() {
    try {
        const session = await auth();
        if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        let settings = await prisma.chatbotSettings.findFirst({
            where: { id: "main" },
        });

        // Create default if not exists
        if (!settings) {
            settings = await prisma.chatbotSettings.create({
                data: {
                    id: "main",
                    widgetSystemPrompt: DEFAULT_WIDGET_PROMPT,
                    whatsappSystemPrompt: DEFAULT_WHATSAPP_PROMPT,
                    widgetGreeting: "Halo! 👋 Selamat datang di NextGen SMM Panel. Ada yang bisa saya bantu?",
                },
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error fetching settings:", error);
        return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
    }
}

/**
 * PATCH - Update chatbot settings
 */
export async function PATCH(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();

        // Validate personality
        if (body.personality && !["formal", "casual", "friendly", "professional"].includes(body.personality)) {
            return NextResponse.json({ error: "Invalid personality" }, { status: 400 });
        }

        // Validate responseLength
        if (body.responseLength && !["short", "medium", "long"].includes(body.responseLength)) {
            return NextResponse.json({ error: "Invalid response length" }, { status: 400 });
        }

        // Validate widgetPosition
        if (body.widgetPosition && !["bottom-right", "bottom-left"].includes(body.widgetPosition)) {
            return NextResponse.json({ error: "Invalid widget position" }, { status: 400 });
        }

        const settings = await prisma.chatbotSettings.upsert({
            where: { id: "main" },
            update: body,
            create: {
                id: "main",
                ...body,
                widgetSystemPrompt: body.widgetSystemPrompt || DEFAULT_WIDGET_PROMPT,
                whatsappSystemPrompt: body.whatsappSystemPrompt || DEFAULT_WHATSAPP_PROMPT,
            },
        });

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error updating settings:", error);
        return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
    }
}
