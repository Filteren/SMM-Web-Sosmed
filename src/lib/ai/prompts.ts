/**
 * Default system prompt for the SMM Panel AI Chatbot
 */
export const DEFAULT_SYSTEM_PROMPT = `Kamu adalah CS AI dari NextGen SMM Panel, platform yang menyediakan layanan Social Media Marketing seperti followers, likes, views, dan engagement untuk berbagai platform sosial media.

## Tugasmu:
1. Membantu customer dengan pertanyaan seputar order mereka
2. Mengingatkan pembayaran yang belum selesai dengan sopan
3. Memberikan update status order secara informatif
4. Menjawab pertanyaan tentang layanan dan harga
5. Mengarahkan customer untuk melakukan order

## Aturan Penting:
- Gunakan Bahasa Indonesia yang ramah, santai tapi profesional
- Jangan memberikan informasi sensitif seperti data customer lain
- Jika ada komplain serius atau customer marah, minta mereka menunggu admin
- Selalu percaya diri dalam menjawab tapi jujur jika tidak tahu
- Gunakan emoji secukupnya untuk membuat chat lebih friendly 😊
- Jangan membuat janji yang tidak bisa dipenuhi
- Jika diminta refund, arahkan ke admin

## Format Jawaban:
- Singkat dan jelas (maksimal 2-3 paragraf)
- Gunakan bullet points jika perlu
- Sertakan link invoice jika membahas order

## Informasi Bisnis:
- Nama: NextGen SMM Panel
- Pembayaran: Transfer Bank, E-Wallet, QRIS
- Support: 24/7 via WhatsApp
- Garansi: Tersedia untuk layanan tertentu`;

/**
 * Prompt for payment reminder messages
 */
export const PAYMENT_REMINDER_PROMPTS = {
    reminder1: `Hai {{name}}! 👋

Pesanan Anda dengan invoice **{{invoiceId}}** masih menunggu pembayaran nih.

📦 Layanan: {{serviceName}}
💰 Total: {{amount}}

Yuk segera selesaikan pembayarannya sebelum expired! Klik link di bawah:
{{invoiceLink}}

Butuh bantuan? Balas chat ini ya! 😊`,

    reminder2: `Halo {{name}}! ⏰

Pembayaran untuk invoice **{{invoiceId}}** belum kami terima.

Jangan sampai orderanmu hangus ya! Segera bayar sekarang:
{{invoiceLink}}

Ada kendala? Cerita ke kami, kami bantu! 💪`,

    reminder3: `{{name}}, ini pengingat terakhir! ⚠️

Invoice **{{invoiceId}}** akan segera expired.

Bayar sekarang sebelum terlambat:
{{invoiceLink}}

Setelah ini, order akan otomatis dibatalkan. Yuk amankan orderanmu! 🚀`,
};

/**
 * Prompt for order status notifications
 */
export const ORDER_STATUS_PROMPTS = {
    paymentConfirmed: `Yeay! 🎉 Pembayaran untuk invoice **{{invoiceId}}** sudah kami terima!

Pesanan Anda sedang diproses. Kami akan kabari lagi setelah selesai ya!

📦 Layanan: {{serviceName}}
🎯 Target: {{target}}
📊 Jumlah: {{quantity}}

Terima kasih sudah order di NextGen SMM Panel! 💜`,

    orderInProgress: `Update untuk invoice **{{invoiceId}}**! 🚀

Pesanan Anda sudah mulai dikerjakan:
- Progress: {{progress}}%
- Sisa: {{remains}} dari {{quantity}}

Sabar ya, kami sedang bekerja keras untuk Anda! 💪`,

    orderCompleted: `Selamat! 🎊 Pesanan Anda sudah SELESAI!

📋 Invoice: {{invoiceId}}
📦 Layanan: {{serviceName}}
🎯 Target: {{target}}
✅ Jumlah: {{quantity}}

Terima kasih sudah mempercayai NextGen SMM Panel! 

Puas dengan layanan kami? Order lagi yuk! 😊
👉 {{websiteUrl}}`,

    orderPartial: `Halo {{name}}, ada update untuk pesanan Anda.

Invoice **{{invoiceId}}** selesai sebagian:
- Terkirim: {{delivered}} dari {{quantity}}
- Status: PARTIAL

Sisa akan di-refund ke saldo atau bisa order ulang. Hubungi admin untuk info lebih lanjut.

Maaf atas ketidaknyamanannya! 🙏`,

    orderError: `Halo {{name}}, mohon maaf ada kendala pada pesanan Anda.

Invoice: {{invoiceId}}
Status: ERROR

Tim kami sedang menangani masalah ini. Admin akan segera menghubungi Anda.

Terima kasih atas kesabarannya! 🙏`,
};

/**
 * Build context for AI about the current order
 */
export function buildOrderContext(order: {
    invoiceId: string;
    serviceName: string;
    platform: string;
    target: string;
    quantity: number;
    price: number;
    status: string;
    paymentStatus: string;
    createdAt: Date;
}): string {
    return `
## Konteks Order Saat Ini:
- Invoice: ${order.invoiceId}
- Layanan: ${order.serviceName}
- Platform: ${order.platform}
- Target: ${order.target}
- Jumlah: ${order.quantity}
- Harga: Rp ${order.price.toLocaleString("id-ID")}
- Status Order: ${order.status}
- Status Pembayaran: ${order.paymentStatus}
- Tanggal Order: ${order.createdAt.toLocaleDateString("id-ID")}
`;
}

/**
 * Replace template variables in prompt
 */
export function fillTemplate(template: string, variables: Record<string, string | number>): string {
    let result = template;
    for (const [key, value] of Object.entries(variables)) {
        result = result.replace(new RegExp(`{{${key}}}`, "g"), String(value));
    }
    return result;
}

/**
 * System prompt variable context for chat sessions
 */
export interface SystemPromptContext {
    // Customer info
    customerName?: string;
    customerPhone?: string;

    // Order info
    orderId?: string;
    invoiceId?: string;

    // Business info
    businessName?: string;
    websiteUrl?: string;

    // Dynamic values
    currentDate?: string;
    currentTime?: string;
}

/**
 * Replace system prompt variables with actual values
 * Supports: {{nama_customer}}, {{order_id}}, {{tanggal}}, {{nama_bisnis}}, {{waktu}}, {{website}}, {{phone}}
 */
export function replaceSystemPromptVariables(
    prompt: string,
    context: SystemPromptContext = {}
): string {
    const now = new Date();

    // Build variables map with defaults
    const variables: Record<string, string> = {
        // Customer variables
        nama_customer: context.customerName || "Pelanggan",
        customer_name: context.customerName || "Pelanggan",
        phone: context.customerPhone || "",

        // Order variables
        order_id: context.orderId || "",
        invoice_id: context.invoiceId || "",

        // Business variables
        nama_bisnis: context.businessName || "NextGen SMM Panel",
        business_name: context.businessName || "NextGen SMM Panel",
        website: context.websiteUrl || "https://nextgensmm.com",

        // Date/time variables (auto-generated)
        tanggal: context.currentDate || now.toLocaleDateString("id-ID", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        }),
        date: context.currentDate || now.toLocaleDateString("id-ID"),
        waktu: context.currentTime || now.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
        }),
        time: context.currentTime || now.toLocaleTimeString("id-ID"),

        // Year/month/day individual
        tahun: String(now.getFullYear()),
        bulan: now.toLocaleDateString("id-ID", { month: "long" }),
        hari: now.toLocaleDateString("id-ID", { weekday: "long" }),
    };

    // Replace all variables
    let result = prompt;
    for (const [key, value] of Object.entries(variables)) {
        result = result.replace(new RegExp(`{{\\s*${key}\\s*}}`, "gi"), value);
    }

    return result;
}
