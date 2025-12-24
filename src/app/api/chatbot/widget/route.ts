import { NextRequest, NextResponse } from "next/server";
import { chat, type ChatMessage } from "@/lib/ai";
import { replaceSystemPromptVariables } from "@/lib/ai/prompts";
import { searchKnowledgeBase, buildKnowledgeContext, incrementKBUsageCount } from "@/lib/ai/knowledge-search";
import {
    getServices,
    getCheapestServices,
    getAvailablePlatforms,
    buildServiceContext,
    detectServiceIntent,
    detectComplaintIntent,
} from "@/lib/ai/database-tools";
import prisma from "@/lib/prisma";

/**
 * Build dynamic system prompt based on settings
 */
function buildSystemPrompt(
    basePrompt: string | null,
    personality: string,
    includeEmoji: boolean,
    responseLength: string,
    servicesContext: string
): string {
    // Default prompts per personality
    const personalityPrompts: Record<string, string> = {
        formal: `Gaya komunikasi:
- Gunakan Bahasa Indonesia baku dan sopan
- Hindari bahasa gaul atau slang
- Answering dengan struktur yang jelas
- Profesional dan to-the-point`,
        casual: `Gaya komunikasi:
- Gunakan Bahasa Indonesia santai seperti ngobrol sama temen
- Boleh pakai bahasa gaul yang umum
- Friendly dan approachable
- Tidak perlu terlalu formal`,
        friendly: `Gaya komunikasi:
- Gunakan Bahasa Indonesia yang hangat dan ramah
- Tunjukkan empati dan perhatian
- Buat customer merasa nyaman
- Personal dan bersahabat`,
        professional: `Gaya komunikasi:
- Efisien dan fokus pada solusi
- Langsung ke inti masalah
- Berikan informasi yang akurat
- Hindari basa-basi berlebihan`,
    };

    // Response length instructions
    const lengthInstructions: Record<string, string> = {
        short: "Jawab singkat maksimal 1-2 kalimat saja.",
        medium: "Jawab dengan lengkap tapi ringkas, sekitar 2-4 kalimat.",
        long: "Berikan jawaban detail dan lengkap, bisa lebih dari 4 kalimat jika diperlukan.",
    };

    // Emoji instruction
    const emojiInstruction = includeEmoji
        ? "Gunakan emoji yang relevan untuk membuat percakapan lebih hidup 😊👍"
        : "JANGAN gunakan emoji sama sekali dalam respons.";

    // Build final prompt
    const finalPrompt = `${basePrompt || getDefaultPrompt()}

${personalityPrompts[personality] || personalityPrompts.friendly}

Aturan Respons:
- ${lengthInstructions[responseLength] || lengthInstructions.medium}
- ${emojiInstruction}
${servicesContext}`;

    return finalPrompt;
}

function getDefaultPrompt(): string {
    return `Kamu adalah CS AI dari NextGen SMM Panel. Tugasmu adalah membantu calon customer dengan:
1. Menjawab pertanyaan tentang layanan (followers, likes, views, dll)
2. Memberikan informasi harga dan paket
3. Menjelaskan cara order
4. Merekomendasikan layanan yang sesuai kebutuhan

Info Platform:
- Instagram, TikTok, YouTube, Facebook, Twitter, Telegram
- Layanan: Followers, Likes, Views, Comments, Shares
- Pembayaran: Transfer, E-Wallet, QRIS
- Proses: Otomatis setelah bayar
- Jika kompleks, arahkan ke WhatsApp admin`;
}

/**
 * Widget chat endpoint for pre-sales AI
 * Now uses dynamic prompts from database settings
 */
export async function POST(request: NextRequest) {
    console.log("[Widget API] Received request");

    try {
        const body = await request.json();
        const { message, visitorId } = body;

        console.log("[Widget API] Message:", message, "Visitor:", visitorId);

        if (!message?.trim()) {
            return NextResponse.json({ error: "Message is required" }, { status: 400 });
        }

        // Generate or use existing visitor ID
        const finalVisitorId = visitorId || `widget_${Date.now()}_${Math.random().toString(36).substring(7)}`;

        // Fetch chatbot settings
        let settings = await prisma.chatbotSettings.findFirst({
            where: { id: "main" },
        });

        // Use defaults if no settings
        const widgetPrompt = settings?.widgetSystemPrompt || null;
        const personality = settings?.personality || "friendly";
        const includeEmoji = settings?.includeEmoji ?? true;
        const responseLength = settings?.responseLength || "medium";

        // Context Memory settings
        const contextMemoryEnabled = settings?.contextMemoryEnabled ?? true;
        const contextMemoryCount = settings?.contextMemoryCount ?? 10;

        // Knowledge Base settings
        const knowledgeBaseEnabled = settings?.knowledgeBaseEnabled ?? true;
        const strictMode = settings?.strictMode ?? false;

        // Advanced AI Settings
        const databaseAccessEnabled = settings?.databaseAccessEnabled ?? true;
        const serviceQueryLimit = settings?.serviceQueryLimit ?? 5;
        const adminWhatsappNumber = settings?.adminWhatsappNumber || null;

        console.log("[Widget API] Settings - Personality:", personality, "Context Memory:", contextMemoryEnabled, "KB:", knowledgeBaseEnabled, "Strict:", strictMode, "DB Access:", databaseAccessEnabled);

        // Find or create chat session for this visitor
        let session = await prisma.chatSession.findFirst({
            where: {
                visitorId: finalVisitorId,
                type: "WEBSITE_WIDGET",
                status: { in: ["BOT_HANDLING", "HUMAN_NEEDED"] },
            },
            include: {
                messages: {
                    orderBy: { createdAt: "asc" },
                    take: contextMemoryEnabled ? contextMemoryCount : 0, // Use configurable count
                },
            },
        });

        if (!session) {
            session = await prisma.chatSession.create({
                data: {
                    type: "WEBSITE_WIDGET",
                    userPhone: "widget-visitor",
                    visitorId: finalVisitorId,
                    status: "BOT_HANDLING",
                    category: "PRE_SALES",
                },
                include: {
                    messages: true,
                },
            });
            console.log("[Widget API] Created new session:", session.id);
        }

        // Save user message
        await prisma.chatMessage.create({
            data: {
                sessionId: session.id,
                role: "USER",
                content: message,
            },
        });

        // Get dynamic services info based on user message intent
        // Pass conversation history for context-aware platform detection (uses same contextMemoryCount)
        let servicesContext = "";
        const conversationHistory = session.messages.map((m) => m.content).slice(-contextMemoryCount);
        const serviceIntent = detectServiceIntent(message, conversationHistory);

        console.log("[Widget API] Intent:", serviceIntent.isServiceQuery, "Platform:", serviceIntent.platform, "Cheapest:", serviceIntent.isCheapest);

        try {
            // Only query database if databaseAccessEnabled is true
            if (databaseAccessEnabled && serviceIntent.isServiceQuery) {
                // Dynamic service query based on user intent
                let services;

                if (serviceIntent.isCheapest) {
                    // Get cheapest services
                    services = await getCheapestServices({
                        platform: serviceIntent.platform,
                        limit: serviceQueryLimit,
                    });
                    console.log("[Widget API] Fetched", services.length, "cheapest services (limit:", serviceQueryLimit, ")");
                } else {
                    // Get services matching intent
                    services = await getServices({
                        platform: serviceIntent.platform,
                        category: serviceIntent.category,
                        limit: serviceQueryLimit,
                    });
                    console.log("[Widget API] Fetched", services.length, "services for", serviceIntent.platform || "all platforms");
                }

                servicesContext = buildServiceContext(services);
            } else if (databaseAccessEnabled) {
                // Just get platform summary
                const platforms = await getAvailablePlatforms();
                if (platforms.length > 0) {
                    servicesContext = `\n\nPlatform tersedia: ${platforms.join(", ")}. Tanyakan untuk harga spesifik.`;
                }
            }
            // If databaseAccessEnabled is false, servicesContext stays empty
        } catch (dbError) {
            console.error("[Widget API] DB error:", dbError);
        }

        // Check if user is complaining - redirect to WhatsApp
        const isComplaint = detectComplaintIntent(message);

        // Build dynamic system prompt with personality settings
        let systemPrompt = buildSystemPrompt(
            widgetPrompt,
            personality,
            includeEmoji,
            responseLength,
            servicesContext
        );

        // Replace variables like {{nama_bisnis}}, {{tanggal}}, etc.
        systemPrompt = replaceSystemPromptVariables(systemPrompt, {
            customerName: session.userName || undefined,
            businessName: "NextGen SMM Panel",
            websiteUrl: "https://nextgensmm.com",
        });

        // Search Knowledge Base for relevant context
        let knowledgeContext = "";
        let usedKBEntryIds: string[] = [];

        if (knowledgeBaseEnabled) {
            const kbEntries = await searchKnowledgeBase(message, 3);
            if (kbEntries.length > 0) {
                knowledgeContext = buildKnowledgeContext(kbEntries);
                usedKBEntryIds = kbEntries.map(e => e.id);
                console.log("[Widget API] Found", kbEntries.length, "relevant KB entries");
            }
        }

        // Append knowledge base context to system prompt
        systemPrompt += knowledgeContext;

        // Add strict mode instructions if enabled
        if (strictMode) {
            systemPrompt += `

## ATURAN STRICT MODE (SANGAT PENTING!):
- HANYA jawab berdasarkan informasi yang ada di Knowledge Base di atas
- JANGAN PERNAH mengarang atau membuat informasi sendiri
- Jika pertanyaan customer TIDAK ada jawabannya di Knowledge Base:
  - Katakan dengan sopan bahwa kamu tidak memiliki informasi tersebut
  - Arahkan customer untuk menghubungi admin via WhatsApp
  - Contoh: "Maaf, untuk pertanyaan ini saya belum memiliki informasinya. Silakan hubungi admin kami via WhatsApp untuk info lebih lanjut ya! 😊"
- JANGAN memberikan informasi tentang garansi, refill, atau kebijakan jika tidak ada di Knowledge Base
- Lebih baik mengaku tidak tahu daripada memberikan informasi yang salah`;
        }

        console.log("[Widget API] System prompt length:", systemPrompt.length);

        // Build conversation history for context memory
        let response: string;

        if (contextMemoryEnabled && session.messages.length > 0) {
            // Multi-turn: include previous messages for context
            const conversationHistory: ChatMessage[] = session.messages.map((msg) => ({
                role: msg.role === "USER" ? "user" : "assistant",
                content: msg.content,
            }));

            // Add current message
            conversationHistory.push({ role: "user", content: message });

            console.log("[Widget API] Using context memory with", conversationHistory.length, "messages");

            // Get active model
            const { getActiveAIModel } = await import("@/lib/ai");
            const activeModel = await getActiveAIModel();

            response = await chat(activeModel.modelId, conversationHistory, systemPrompt);
        } else {
            // Single-turn: just current message
            console.log("[Widget API] Context memory disabled, using single message");
            const { simpleChat } = await import("@/lib/ai");
            response = await simpleChat(message, systemPrompt);
        }

        // Save bot response
        await prisma.chatMessage.create({
            data: {
                sessionId: session.id,
                role: "BOT",
                content: response,
            },
        });

        // Update session
        await prisma.chatSession.update({
            where: { id: session.id },
            data: { updatedAt: new Date() },
        });

        // Update KB usage counts if any were used
        if (usedKBEntryIds.length > 0) {
            incrementKBUsageCount(usedKBEntryIds);
        }

        console.log("[Widget API] AI Response:", response?.substring(0, 100));

        return NextResponse.json({
            response,
            sessionId: session.id,
            visitorId: finalVisitorId,
        });
    } catch (error) {
        console.error("[Widget API] Error:", error);
        return NextResponse.json(
            { error: "Failed to process message", details: error instanceof Error ? error.message : "Unknown error" },
            { status: 500 }
        );
    }
}
