import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Get all knowledge base entries
 */
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const category = searchParams.get("category");
        const search = searchParams.get("search");

        const where: Record<string, unknown> = {};
        if (category && category !== "all") {
            where.category = category;
        }
        if (search) {
            where.OR = [
                { question: { contains: search, mode: "insensitive" } },
                { answer: { contains: search, mode: "insensitive" } },
            ];
        }

        const entries = await prisma.knowledgeBase.findMany({
            where,
            orderBy: [{ usageCount: "desc" }, { question: "asc" }],
        });

        // Get categories
        const categories = await prisma.knowledgeBase.groupBy({
            by: ["category"],
            _count: true,
        });

        return NextResponse.json({
            entries,
            categories: categories.filter((c) => c.category).map((c) => ({
                name: c.category,
                count: c._count,
            })),
        });
    } catch (error) {
        console.error("Error fetching knowledge base:", error);
        return NextResponse.json(
            { error: "Failed to fetch knowledge base" },
            { status: 500 }
        );
    }
}

/**
 * Create a new knowledge base entry
 */
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { question, answer, category, keywords } = body;

        if (!question?.trim() || !answer?.trim()) {
            return NextResponse.json(
                { error: "Question and answer are required" },
                { status: 400 }
            );
        }

        const entry = await prisma.knowledgeBase.create({
            data: {
                question: question.trim(),
                answer: answer.trim(),
                category: category?.trim() || null,
                keywords: keywords || [],
            },
        });

        return NextResponse.json(entry);
    } catch (error) {
        console.error("Error creating knowledge base entry:", error);
        return NextResponse.json(
            { error: "Failed to create entry" },
            { status: 500 }
        );
    }
}

/**
 * Update a knowledge base entry
 */
export async function PATCH(request: NextRequest) {
    try {
        const session = await auth();
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { id, question, answer, category, keywords, isActive } = body;

        if (!id) {
            return NextResponse.json({ error: "ID is required" }, { status: 400 });
        }

        const updateData: Record<string, unknown> = {};
        if (question !== undefined) updateData.question = question.trim();
        if (answer !== undefined) updateData.answer = answer.trim();
        if (category !== undefined) updateData.category = category?.trim() || null;
        if (keywords !== undefined) updateData.keywords = keywords;
        if (isActive !== undefined) updateData.isActive = isActive;

        const entry = await prisma.knowledgeBase.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json(entry);
    } catch (error) {
        console.error("Error updating knowledge base entry:", error);
        return NextResponse.json(
            { error: "Failed to update entry" },
            { status: 500 }
        );
    }
}

/**
 * Delete a knowledge base entry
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

        await prisma.knowledgeBase.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting knowledge base entry:", error);
        return NextResponse.json(
            { error: "Failed to delete entry" },
            { status: 500 }
        );
    }
}
