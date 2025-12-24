import prisma from "@/lib/prisma";

export interface KnowledgeEntry {
    id: string;
    question: string;
    answer: string;
    category: string | null;
    keywords: string[];
    relevanceScore: number;
}

/**
 * Search knowledge base for entries matching the user's query
 * Uses keyword matching and question similarity
 */
export async function searchKnowledgeBase(
    query: string,
    limit: number = 3
): Promise<KnowledgeEntry[]> {
    try {
        // Normalize query
        const normalizedQuery = query.toLowerCase().trim();
        const queryWords = normalizedQuery.split(/\s+/).filter(w => w.length > 2);

        // Fetch active knowledge base entries
        const entries = await prisma.knowledgeBase.findMany({
            where: { isActive: true },
            orderBy: { usageCount: "desc" },
        });

        if (entries.length === 0) {
            console.log("[KB Search] No knowledge base entries found");
            return [];
        }

        // Score each entry
        const scoredEntries = entries.map(entry => {
            let score = 0;

            // Check keyword matches (highest priority)
            const keywordMatches = entry.keywords.filter(keyword =>
                normalizedQuery.includes(keyword.toLowerCase())
            );
            score += keywordMatches.length * 10;

            // Check if query contains words from question
            const questionWords = entry.question.toLowerCase().split(/\s+/);
            const questionMatches = queryWords.filter(word =>
                questionWords.some(qw => qw.includes(word) || word.includes(qw))
            );
            score += questionMatches.length * 5;

            // Check category relevance
            if (entry.category) {
                const categoryLower = entry.category.toLowerCase();

                // Payment related
                if ((normalizedQuery.includes("bayar") || normalizedQuery.includes("payment") ||
                    normalizedQuery.includes("transfer") || normalizedQuery.includes("qris")) &&
                    categoryLower === "pembayaran") {
                    score += 15;
                }

                // Order/status related
                if ((normalizedQuery.includes("order") || normalizedQuery.includes("pesanan") ||
                    normalizedQuery.includes("status") || normalizedQuery.includes("cek")) &&
                    (categoryLower === "order" || categoryLower === "status")) {
                    score += 15;
                }

                // Service related
                if ((normalizedQuery.includes("layanan") || normalizedQuery.includes("service") ||
                    normalizedQuery.includes("followers") || normalizedQuery.includes("likes") ||
                    normalizedQuery.includes("views")) &&
                    categoryLower === "layanan") {
                    score += 15;
                }

                // FAQ/terms related
                if ((normalizedQuery.includes("syarat") || normalizedQuery.includes("ketentuan") ||
                    normalizedQuery.includes("garansi") || normalizedQuery.includes("refund")) &&
                    (categoryLower === "ketentuan" || categoryLower === "faq")) {
                    score += 15;
                }

                // Promo related
                if ((normalizedQuery.includes("promo") || normalizedQuery.includes("diskon") ||
                    normalizedQuery.includes("murah") || normalizedQuery.includes("sale")) &&
                    categoryLower === "promo") {
                    score += 15;
                }
            }

            // Boost by usage count (popular entries likely more relevant)
            score += Math.min(entry.usageCount * 0.1, 5);

            return {
                id: entry.id,
                question: entry.question,
                answer: entry.answer,
                category: entry.category,
                keywords: entry.keywords,
                relevanceScore: score,
            };
        });

        // Filter and sort by score
        const relevantEntries = scoredEntries
            .filter(e => e.relevanceScore > 0)
            .sort((a, b) => b.relevanceScore - a.relevanceScore)
            .slice(0, limit);

        console.log(`[KB Search] Found ${relevantEntries.length} relevant entries for: "${query.substring(0, 50)}..."`);

        return relevantEntries;
    } catch (error) {
        console.error("[KB Search] Error searching knowledge base:", error);
        return [];
    }
}

/**
 * Build a context string from knowledge base entries for AI prompt
 */
export function buildKnowledgeContext(entries: KnowledgeEntry[]): string {
    if (entries.length === 0) return "";

    let context = "\n\n## Informasi dari Knowledge Base:\n";
    context += "Berikut adalah informasi yang relevan untuk menjawab pertanyaan customer:\n\n";

    entries.forEach((entry, index) => {
        context += `**${index + 1}. ${entry.question}**\n`;
        context += `${entry.answer}\n\n`;
    });

    context += "Gunakan informasi di atas untuk menjawab dengan akurat dan lengkap.\n";

    return context;
}

/**
 * Update usage count for knowledge base entries that were used
 */
export async function incrementKBUsageCount(entryIds: string[]): Promise<void> {
    if (entryIds.length === 0) return;

    try {
        await prisma.knowledgeBase.updateMany({
            where: { id: { in: entryIds } },
            data: { usageCount: { increment: 1 } },
        });
    } catch (error) {
        console.error("[KB] Error incrementing usage count:", error);
    }
}
