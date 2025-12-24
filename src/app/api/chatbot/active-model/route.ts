import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

/**
 * GET - Get the current global active AI model
 */
export async function GET() {
    try {
        const session = await auth();
        if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Get the default model
        const defaultModel = await prisma.aIModel.findFirst({
            where: { isDefault: true, isActive: true },
            include: {
                provider: {
                    select: { name: true, displayName: true, isActive: true }
                }
            },
        });

        if (defaultModel && defaultModel.provider.isActive) {
            return NextResponse.json({
                activeModel: {
                    id: defaultModel.id,
                    modelId: defaultModel.modelId,
                    displayName: defaultModel.displayName,
                    provider: defaultModel.provider.name,
                    providerDisplayName: defaultModel.provider.displayName,
                },
            });
        }

        // Fallback
        return NextResponse.json({
            activeModel: {
                id: null,
                modelId: "gemini-2.5-flash",
                displayName: "Gemini 2.5 Flash (Default)",
                provider: "gemini",
                providerDisplayName: "Google Gemini",
            },
        });
    } catch (error) {
        console.error("Error fetching active model:", error);
        return NextResponse.json({ error: "Failed to fetch active model" }, { status: 500 });
    }
}

/**
 * POST - Set a model as the global active (default) model
 */
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { modelId } = body;

        if (!modelId) {
            return NextResponse.json({ error: "modelId is required" }, { status: 400 });
        }

        // Find the model
        const model = await prisma.aIModel.findUnique({
            where: { id: modelId },
            include: { provider: true },
        });

        if (!model) {
            return NextResponse.json({ error: "Model not found" }, { status: 404 });
        }

        // Unset all other defaults
        await prisma.aIModel.updateMany({
            where: { isDefault: true },
            data: { isDefault: false },
        });

        // Set this model as default
        const updatedModel = await prisma.aIModel.update({
            where: { id: modelId },
            data: { isDefault: true, isActive: true },
            include: { provider: true },
        });

        return NextResponse.json({
            success: true,
            activeModel: {
                id: updatedModel.id,
                modelId: updatedModel.modelId,
                displayName: updatedModel.displayName,
                provider: updatedModel.provider.name,
                providerDisplayName: updatedModel.provider.displayName,
            },
        });
    } catch (error) {
        console.error("Error setting active model:", error);
        return NextResponse.json({ error: "Failed to set active model" }, { status: 500 });
    }
}
