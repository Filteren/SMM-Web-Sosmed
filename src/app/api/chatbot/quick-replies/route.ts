import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Get all quick replies
 */
export async function GET() {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const replies = await prisma.chatQuickReply.findMany({
            orderBy: [{ usageCount: "desc" }, { title: "asc" }],
        });

        return NextResponse.json(replies);
    } catch (error) {
        console.error("Error fetching quick replies:", error);
        return NextResponse.json(
            { error: "Failed to fetch quick replies" },
            { status: 500 }
        );
    }
}

/**
 * Create a new quick reply
 */
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { title, content, category, shortcut } = body;

        if (!title?.trim() || !content?.trim()) {
            return NextResponse.json(
                { error: "Title and content are required" },
                { status: 400 }
            );
        }

        const reply = await prisma.chatQuickReply.create({
            data: {
                title: title.trim(),
                content: content.trim(),
                category: category?.trim() || null,
                shortcut: shortcut?.trim() || null,
            },
        });

        return NextResponse.json(reply);
    } catch (error) {
        console.error("Error creating quick reply:", error);
        return NextResponse.json(
            { error: "Failed to create quick reply" },
            { status: 500 }
        );
    }
}

/**
 * Update a quick reply
 */
export async function PATCH(request: NextRequest) {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { id, title, content, category, shortcut, isActive } = body;

        if (!id) {
            return NextResponse.json({ error: "ID is required" }, { status: 400 });
        }

        const updateData: Record<string, unknown> = {};
        if (title !== undefined) updateData.title = title.trim();
        if (content !== undefined) updateData.content = content.trim();
        if (category !== undefined) updateData.category = category?.trim() || null;
        if (shortcut !== undefined) updateData.shortcut = shortcut?.trim() || null;
        if (isActive !== undefined) updateData.isActive = isActive;

        const reply = await prisma.chatQuickReply.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json(reply);
    } catch (error) {
        console.error("Error updating quick reply:", error);
        return NextResponse.json(
            { error: "Failed to update quick reply" },
            { status: 500 }
        );
    }
}

/**
 * Delete a quick reply
 */
export async function DELETE(request: NextRequest) {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "ID is required" }, { status: 400 });
        }

        await prisma.chatQuickReply.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting quick reply:", error);
        return NextResponse.json(
            { error: "Failed to delete quick reply" },
            { status: 500 }
        );
    }
}
