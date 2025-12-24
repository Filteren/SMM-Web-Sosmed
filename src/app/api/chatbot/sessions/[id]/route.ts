import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { takeoverSession, releaseSession, closeSession } from "@/lib/chatbot";
import { waha } from "@/lib/waha";

interface RouteParams {
    params: Promise<{ id: string }>;
}

/**
 * Get a single chat session with all messages
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        const chatSession = await prisma.chatSession.findUnique({
            where: { id },
            include: {
                user: {
                    select: { id: true, name: true, email: true, phone: true },
                },
                messages: {
                    orderBy: { createdAt: "asc" },
                },
            },
        });

        if (!chatSession) {
            return NextResponse.json({ error: "Session not found" }, { status: 404 });
        }

        // Get related order if exists
        let order = null;
        if (chatSession.orderId) {
            order = await prisma.order.findUnique({
                where: { id: chatSession.orderId },
                include: { service: true },
            });
        }

        return NextResponse.json({ session: chatSession, order });
    } catch (error) {
        console.error("Error fetching session:", error);
        return NextResponse.json(
            { error: "Failed to fetch session" },
            { status: 500 }
        );
    }
}

/**
 * Update a chat session (takeover, release, close, update status)
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { action, status: newStatus, summary } = body;

        // Handle specific actions
        if (action === "takeover") {
            await takeoverSession(id, session.user.id);
            return NextResponse.json({ success: true, action: "takeover" });
        }

        if (action === "release") {
            await releaseSession(id);
            return NextResponse.json({ success: true, action: "release" });
        }

        if (action === "close") {
            await closeSession(id);
            return NextResponse.json({ success: true, action: "close" });
        }

        // General update
        const updateData: Record<string, unknown> = {};
        if (newStatus) updateData.status = newStatus;
        if (summary !== undefined) updateData.summary = summary;

        const updated = await prisma.chatSession.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json({ success: true, session: updated });
    } catch (error) {
        console.error("Error updating session:", error);
        return NextResponse.json(
            { error: "Failed to update session" },
            { status: 500 }
        );
    }
}

/**
 * Send a message as admin
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { message } = body;

        if (!message?.trim()) {
            return NextResponse.json({ error: "Message is required" }, { status: 400 });
        }

        // Get the chat session
        const chatSession = await prisma.chatSession.findUnique({
            where: { id },
        });

        if (!chatSession) {
            return NextResponse.json({ error: "Session not found" }, { status: 404 });
        }

        // Save the message
        const newMessage = await prisma.chatMessage.create({
            data: {
                sessionId: id,
                role: "ADMIN",
                content: message,
            },
        });

        // Send via WhatsApp
        // Use userChatId (with @lid suffix) if available, fallback to userPhone
        const destination = chatSession.userChatId || chatSession.userPhone;
        try {
            console.log("[Admin Send] Sending message to:", destination);
            await waha.sendMessage(destination, message);
        } catch (wahaError) {
            console.error("[Admin Send] Failed to send WhatsApp message:", wahaError);
            // Message is saved, just notify about send failure
        }

        // Update session
        await prisma.chatSession.update({
            where: { id },
            data: {
                takenByAdmin: session.user.id,
                status: "HUMAN_NEEDED",
            },
        });

        return NextResponse.json({ success: true, message: newMessage });
    } catch (error) {
        console.error("Error sending message:", error);
        return NextResponse.json(
            { error: "Failed to send message" },
            { status: 500 }
        );
    }
}
