import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize with API key
const apiKey = process.env.GOOGLE_AI_API_KEY;
if (!apiKey) {
    console.warn("[Gemini] Warning: GOOGLE_AI_API_KEY not set");
}

const genAI = new GoogleGenerativeAI(apiKey || "");

// Allow any Gemini/Gemma model string
export type GeminiModel = string;

export interface ChatMessage {
    role: "user" | "model";
    content: string;
}

export async function geminiChat(
    model: GeminiModel,
    messages: ChatMessage[],
    systemPrompt?: string
): Promise<string> {
    try {
        console.log("[Gemini] ===== STARTING CHAT =====");
        console.log("[Gemini] Model:", model);
        console.log("[Gemini] API Key set:", !!apiKey);
        console.log("[Gemini] Messages count:", messages.length);

        const geminiModel = genAI.getGenerativeModel({
            model,
            systemInstruction: systemPrompt,
        });

        // Build conversation history
        const history = messages.slice(0, -1).map((msg) => ({
            role: msg.role as "user" | "model",
            parts: [{ text: msg.content }],
        }));

        const chat = geminiModel.startChat({ history });

        // Get the last message to send
        const lastMessage = messages[messages.length - 1];
        const result = await chat.sendMessage(lastMessage.content);
        const response = result.response;

        const text = response.text();
        console.log("[Gemini] Success! Response length:", text?.length);

        return text || "Maaf, saya tidak bisa memproses permintaan Anda saat ini.";
    } catch (error) {
        console.error("[Gemini] Chat error:", error);
        if (error instanceof Error) {
            console.error("[Gemini] Error details:", error.message);
            // If model not found, try fallback
            if (error.message.includes("not found") || error.message.includes("404")) {
                console.log("[Gemini] Model not found, trying fallback...");
                return geminiChat("gemini-1.5-flash", messages, systemPrompt);
            }
        }
        throw new Error("Failed to get AI response");
    }
}

export async function geminiSimpleChat(
    prompt: string,
    systemPrompt?: string,
    model: GeminiModel = "gemini-1.5-flash"
): Promise<string> {
    try {
        console.log("[Gemini] ===== SIMPLE CHAT =====");
        console.log("[Gemini] Model:", model);
        console.log("[Gemini] API Key set:", !!apiKey);
        console.log("[Gemini] Prompt length:", prompt?.length);

        const geminiModel = genAI.getGenerativeModel({
            model,
            systemInstruction: systemPrompt,
        });

        console.log("[Gemini] Calling generateContent...");
        const result = await geminiModel.generateContent(prompt);
        const response = result.response;

        const text = response.text();
        console.log("[Gemini] Success! Response:", text?.substring(0, 100));

        return text || "Maaf, saya tidak bisa memproses permintaan Anda saat ini.";
    } catch (error) {
        console.error("[Gemini] SimpleChat error:", error);
        if (error instanceof Error) {
            console.error("[Gemini] Error message:", error.message);

            // If model not found or invalid, try fallback
            if (error.message.includes("not found") || error.message.includes("404") || error.message.includes("invalid")) {
                console.log("[Gemini] Model issue, trying fallback to gemini-1.5-flash...");

                const fallbackModel = genAI.getGenerativeModel({
                    model: "gemini-1.5-flash",
                    systemInstruction: systemPrompt,
                });

                const result = await fallbackModel.generateContent(prompt);
                return result.response.text() || "Maaf, saya tidak bisa memproses permintaan saat ini.";
            }
        }
        throw new Error("Failed to get AI response: " + (error instanceof Error ? error.message : "Unknown error"));
    }
}
