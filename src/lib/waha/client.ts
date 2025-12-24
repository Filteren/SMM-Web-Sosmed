import type {
    WahaSendMessageRequest,
    WahaSendMessageResponse,
    WahaSessionStatus
} from "./types";

const WAHA_API_URL = process.env.WAHA_API_URL || "https://waha.srv1159553.hstgr.cloud";
const WAHA_API_KEY = process.env.WAHA_API_KEY || "";
const WAHA_SESSION = process.env.WAHA_SESSION || "default";

/**
 * Waha WhatsApp API Client
 */
class WahaClient {
    private baseUrl: string;
    private apiKey: string;
    private session: string;

    constructor() {
        this.baseUrl = WAHA_API_URL.replace(/\/$/, ""); // Remove trailing slash
        this.apiKey = WAHA_API_KEY;
        this.session = WAHA_SESSION;
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        const response = await fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                "X-Api-Key": this.apiKey,
                ...options.headers,
            },
        });

        if (!response.ok) {
            const error = await response.text();
            console.error("Waha API error:", error);
            throw new Error(`Waha API error: ${response.status} - ${error}`);
        }

        return response.json();
    }

    /**
     * Format phone number to WhatsApp format
     * If already has @ suffix (like @lid, @c.us), preserve it
     */
    formatPhoneNumber(phone: string): string {
        // If already has WhatsApp format suffix, return as-is
        if (phone.includes("@")) {
            return phone;
        }

        // Remove all non-digits
        let cleaned = phone.replace(/\D/g, "");

        // Convert 08xxx to 628xxx
        if (cleaned.startsWith("0")) {
            cleaned = "62" + cleaned.slice(1);
        }

        // Add @c.us suffix for individual chats
        return `${cleaned}@c.us`;
    }

    /**
     * Extract phone number from WhatsApp ID
     */
    extractPhoneNumber(waId: string): string {
        return waId.replace("@c.us", "").replace("@s.whatsapp.net", "");
    }

    /**
     * Send a text message
     */
    async sendMessage(
        phone: string,
        text: string
    ): Promise<WahaSendMessageResponse> {
        const chatId = this.formatPhoneNumber(phone);

        const payload: WahaSendMessageRequest = {
            chatId,
            text,
            session: this.session,
        };

        return this.request<WahaSendMessageResponse>(
            `/api/sendText`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    }

    /**
     * Send a message with buttons (if supported)
     */
    async sendMessageWithButtons(
        phone: string,
        text: string,
        buttons: Array<{ id: string; text: string }>
    ): Promise<WahaSendMessageResponse> {
        const chatId = this.formatPhoneNumber(phone);

        return this.request<WahaSendMessageResponse>(
            `/api/sendButtons`,
            {
                method: "POST",
                body: JSON.stringify({
                    chatId,
                    text,
                    buttons,
                    session: this.session,
                }),
            }
        );
    }

    /**
     * Send an image with caption
     */
    async sendImage(
        phone: string,
        imageUrl: string,
        caption?: string
    ): Promise<WahaSendMessageResponse> {
        const chatId = this.formatPhoneNumber(phone);

        return this.request<WahaSendMessageResponse>(
            `/api/sendImage`,
            {
                method: "POST",
                body: JSON.stringify({
                    chatId,
                    file: { url: imageUrl },
                    caption,
                    session: this.session,
                }),
            }
        );
    }

    /**
     * Get session status
     */
    async getSessionStatus(): Promise<WahaSessionStatus> {
        return this.request<WahaSessionStatus>(
            `/api/sessions/${this.session}`
        );
    }

    /**
     * Check if session is ready
     */
    async isReady(): Promise<boolean> {
        try {
            const status = await this.getSessionStatus();
            return status.status === "WORKING";
        } catch {
            return false;
        }
    }

    /**
     * Start session
     */
    async startSession(): Promise<WahaSessionStatus> {
        return this.request<WahaSessionStatus>(
            `/api/sessions/${this.session}/start`,
            { method: "POST" }
        );
    }

    /**
     * Stop session
     */
    async stopSession(): Promise<void> {
        await this.request<void>(
            `/api/sessions/${this.session}/stop`,
            { method: "POST" }
        );
    }

    /**
     * Get QR code for session
     */
    async getQRCode(): Promise<{ value: string; format: string }> {
        return this.request<{ value: string; format: string }>(
            `/api/sessions/${this.session}/qr`
        );
    }
}

// Singleton instance
export const waha = new WahaClient();

export default waha;
