import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

/**
 * GET - List all AI providers with their models
 */
export async function GET() {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        let providers = await prisma.aIProvider.findMany({
            include: {
                models: {
                    orderBy: { sortOrder: "asc" },
                },
            },
            orderBy: { sortOrder: "asc" },
        });

        // Seed default providers if none exist
        if (providers.length === 0) {
            await seedDefaultProviders();
            providers = await prisma.aIProvider.findMany({
                include: {
                    models: {
                        orderBy: { sortOrder: "asc" },
                    },
                },
                orderBy: { sortOrder: "asc" },
            });
        }

        return NextResponse.json(providers);
    } catch (error) {
        console.error("Error fetching AI providers:", error);
        return NextResponse.json(
            { error: "Failed to fetch AI providers" },
            { status: 500 }
        );
    }
}

/**
 * POST - Create new AI provider
 */
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { name, displayName, apiKey, baseUrl } = body;

        if (!name || !displayName) {
            return NextResponse.json(
                { error: "Name and displayName are required" },
                { status: 400 }
            );
        }

        const provider = await prisma.aIProvider.create({
            data: {
                name: name.toLowerCase(),
                displayName,
                apiKey,
                baseUrl,
                isConfigured: !!apiKey,
            },
        });

        return NextResponse.json(provider);
    } catch (error) {
        console.error("Error creating AI provider:", error);
        return NextResponse.json(
            { error: "Failed to create AI provider" },
            { status: 500 }
        );
    }
}

/**
 * PATCH - Update AI provider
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
                { error: "Provider ID is required" },
                { status: 400 }
            );
        }

        // Auto-set isConfigured if apiKey is provided
        if (data.apiKey !== undefined) {
            data.isConfigured = !!data.apiKey;
        }

        const provider = await prisma.aIProvider.update({
            where: { id },
            data,
        });

        return NextResponse.json(provider);
    } catch (error) {
        console.error("Error updating AI provider:", error);
        return NextResponse.json(
            { error: "Failed to update AI provider" },
            { status: 500 }
        );
    }
}

/**
 * Seed default AI providers
 */
async function seedDefaultProviders() {
    const defaultProviders = [
        {
            name: "gemini",
            displayName: "Google Gemini",
            apiKey: process.env.GOOGLE_AI_API_KEY || null,
            isActive: true,
            isConfigured: !!process.env.GOOGLE_AI_API_KEY,
            sortOrder: 1,
            models: [
                { modelId: "gemini-2.5-flash", displayName: "Gemini 2.5 Flash", description: "Latest fast model", isDefault: true, sortOrder: 1 },
                { modelId: "gemini-1.5-pro", displayName: "Gemini 1.5 Pro", description: "Advanced reasoning", sortOrder: 2 },
                { modelId: "gemini-1.5-flash", displayName: "Gemini 1.5 Flash", description: "Fast responses", sortOrder: 3 },
            ],
        },
        {
            name: "openai",
            displayName: "OpenAI ChatGPT",
            apiKey: process.env.OPENAI_API_KEY || null,
            isActive: true,
            isConfigured: !!process.env.OPENAI_API_KEY,
            sortOrder: 2,
            models: [
                { modelId: "gpt-4o", displayName: "GPT-4o", description: "Most capable model", isDefault: true, sortOrder: 1 },
                { modelId: "gpt-4o-mini", displayName: "GPT-4o Mini", description: "Fast and affordable", sortOrder: 2 },
                { modelId: "gpt-4-turbo", displayName: "GPT-4 Turbo", description: "High performance", sortOrder: 3 },
            ],
        },
        {
            name: "anthropic",
            displayName: "Anthropic Claude",
            apiKey: null,
            isActive: true,
            isConfigured: false,
            sortOrder: 3,
            models: [
                { modelId: "claude-3-opus", displayName: "Claude 3 Opus", description: "Most intelligent", isDefault: true, sortOrder: 1 },
                { modelId: "claude-3-sonnet", displayName: "Claude 3 Sonnet", description: "Balanced", sortOrder: 2 },
                { modelId: "claude-3-haiku", displayName: "Claude 3 Haiku", description: "Fast", sortOrder: 3 },
            ],
        },
    ];

    for (const providerData of defaultProviders) {
        const { models, ...provider } = providerData;

        const createdProvider = await prisma.aIProvider.create({
            data: provider,
        });

        for (const model of models) {
            await prisma.aIModel.create({
                data: {
                    ...model,
                    providerId: createdProvider.id,
                },
            });
        }
    }
}
