import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

/**
 * GET - List models for a provider
 */
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const providerId = searchParams.get("providerId");

        const where = providerId ? { providerId } : {};

        const models = await prisma.aIModel.findMany({
            where,
            include: {
                provider: {
                    select: { name: true, displayName: true },
                },
            },
            orderBy: { sortOrder: "asc" },
        });

        return NextResponse.json(models);
    } catch (error) {
        console.error("Error fetching AI models:", error);
        return NextResponse.json(
            { error: "Failed to fetch AI models" },
            { status: 500 }
        );
    }
}

/**
 * POST - Create new AI model
 */
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { providerId, modelId, displayName, description, maxTokens } = body;

        if (!providerId || !modelId || !displayName) {
            return NextResponse.json(
                { error: "providerId, modelId, and displayName are required" },
                { status: 400 }
            );
        }

        const model = await prisma.aIModel.create({
            data: {
                providerId,
                modelId,
                displayName,
                description,
                maxTokens: maxTokens || 8192,
            },
        });

        return NextResponse.json(model);
    } catch (error) {
        console.error("Error creating AI model:", error);
        return NextResponse.json(
            { error: "Failed to create AI model" },
            { status: 500 }
        );
    }
}

/**
 * PATCH - Update AI model
 */
export async function PATCH(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { id, ...data } = body;

        if (!id) {
            return NextResponse.json(
                { error: "Model ID is required" },
                { status: 400 }
            );
        }

        // If setting as default, unset other defaults for same provider
        if (data.isDefault === true) {
            const model = await prisma.aIModel.findUnique({ where: { id } });
            if (model) {
                await prisma.aIModel.updateMany({
                    where: { providerId: model.providerId, isDefault: true },
                    data: { isDefault: false },
                });
            }
        }

        const updatedModel = await prisma.aIModel.update({
            where: { id },
            data,
        });

        return NextResponse.json(updatedModel);
    } catch (error) {
        console.error("Error updating AI model:", error);
        return NextResponse.json(
            { error: "Failed to update AI model" },
            { status: 500 }
        );
    }
}

/**
 * DELETE - Delete AI model
 */
export async function DELETE(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { error: "Model ID is required" },
                { status: 400 }
            );
        }

        await prisma.aIModel.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting AI model:", error);
        return NextResponse.json(
            { error: "Failed to delete AI model" },
            { status: 500 }
        );
    }
}

/**
 * Get active model for chatbot
 */
export async function getActiveModel(): Promise<{ provider: string; modelId: string } | null> {
    try {
        // First try to get from chatbot settings
        const settings = await prisma.chatbotSettings.findFirst({
            where: { id: "main" },
        });

        if (settings?.aiModel) {
            return { provider: "gemini", modelId: settings.aiModel };
        }

        // Fallback to default model from providers
        const defaultModel = await prisma.aIModel.findFirst({
            where: { isDefault: true, isActive: true },
            include: { provider: true },
        });

        if (defaultModel) {
            return { provider: defaultModel.provider.name, modelId: defaultModel.modelId };
        }

        // Ultimate fallback
        return { provider: "gemini", modelId: "gemini-2.5-flash" };
    } catch {
        return { provider: "gemini", modelId: "gemini-2.5-flash" };
    }
}
