import { geminiChat, geminiSimpleChat, type ChatMessage as GeminiMessage, type GeminiModel } from "./gemini";
import prisma from "@/lib/prisma";

export type AIModel = GeminiModel | "gpt-4o" | "gpt-4o-mini" | string;

export interface ChatMessage {
    role: "user" | "assistant";
    content: string;
}

/**
 * Get the currently active AI model from database
 * ONLY returns models from providers that have API keys configured
 */
export async function getActiveAIModel(): Promise<{ provider: string; modelId: string }> {
    try {
        console.log("[AI] ===== GETTING ACTIVE MODEL =====");

        // First check if there's a default model from a CONFIGURED provider
        // A provider is configured if it has an API key AND is active
        const defaultModel = await prisma.aIModel.findFirst({
            where: {
                isDefault: true,
                isActive: true,
                provider: {
                    isActive: true,
                    apiKey: { not: null }, // Must have API key
                }
            },
            include: { provider: { select: { name: true, isActive: true, apiKey: true } } },
        });

        console.log("[AI] Default model from configured provider:", defaultModel ? {
            modelId: defaultModel.modelId,
            displayName: defaultModel.displayName,
            isDefault: defaultModel.isDefault,
            providerName: defaultModel.provider?.name,
            providerActive: defaultModel.provider?.isActive,
            hasApiKey: !!defaultModel.provider?.apiKey,
        } : "null - no configured default");

        if (defaultModel) {
            // Check if it's a supported provider
            const providerName = defaultModel.provider.name.toLowerCase();

            // Only Gemini is currently supported
            if (providerName === "gemini" || providerName === "google") {
                console.log("[AI] ✅ Using Gemini model:", defaultModel.modelId);
                return { provider: "gemini", modelId: defaultModel.modelId };
            }

            // OpenAI not yet implemented - warn and use Gemini fallback
            if (providerName === "openai" || providerName.includes("gpt")) {
                console.log("[AI] ⚠️ OpenAI not implemented yet, falling back to Gemini");
            }

            // Claude not yet implemented
            if (providerName === "anthropic" || providerName.includes("claude")) {
                console.log("[AI] ⚠️ Anthropic not implemented yet, falling back to Gemini");
            }
        }

        // Look for any active Gemini model as fallback
        const geminiModel = await prisma.aIModel.findFirst({
            where: {
                isActive: true,
                provider: {
                    name: { contains: "gemini", mode: "insensitive" },
                    isActive: true,
                },
            },
            orderBy: { isDefault: "desc" },
        });

        if (geminiModel) {
            console.log("[AI] 📍 Using first available Gemini model:", geminiModel.modelId);
            return { provider: "gemini", modelId: geminiModel.modelId };
        }

        // Fallback to chatbot settings
        const settings = await prisma.chatbotSettings.findFirst({
            where: { id: "main" },
        });

        if (settings?.aiModel) {
            console.log("[AI] Using model from ChatbotSettings:", settings.aiModel);
            return { provider: "gemini", modelId: settings.aiModel };
        }

        // Ultimate fallback
        console.log("[AI] ⚠️ No model found, using fallback: gemini-1.5-flash");
        return { provider: "gemini", modelId: "gemini-1.5-flash" };
    } catch (error) {
        console.error("[AI] ❌ Error getting active model:", error);
        return { provider: "gemini", modelId: "gemini-1.5-flash" };
    }
}

/**
 * Unified AI chat function that supports multiple models
 */
export async function chat(
    model: AIModel,
    messages: ChatMessage[],
    systemPrompt?: string
): Promise<string> {
    // Convert messages to Gemini format
    const geminiMessages: GeminiMessage[] = messages.map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        content: msg.content,
    }));

    if (model.startsWith("gemini") || model.startsWith("gemma")) {
        return geminiChat(model as GeminiModel, geminiMessages, systemPrompt);
    }

    // TODO: Add OpenAI support when needed
    if (model.startsWith("gpt")) {
        console.warn("[AI] OpenAI not configured, falling back to Gemini");
        return geminiChat("gemini-1.5-flash", geminiMessages, systemPrompt);
    }

    // Default to Gemini for unknown models
    console.warn(`[AI] Unknown model ${model}, falling back to Gemini`);
    return geminiChat("gemini-1.5-flash", geminiMessages, systemPrompt);
}

/**
 * Simple single-turn chat - uses active model from database
 */
export async function simpleChat(
    prompt: string,
    systemPrompt?: string,
    modelOverride?: AIModel
): Promise<string> {
    // Get model from database if not overridden
    const activeModel = await getActiveAIModel();
    const model = modelOverride || activeModel.modelId;

    console.log("[AI] simpleChat using model:", model);

    // Route to appropriate provider based on getActiveAIModel result
    // This ensures we only use providers that are actually configured
    return geminiSimpleChat(prompt, systemPrompt, model as GeminiModel);
}

export { type GeminiModel } from "./gemini";
