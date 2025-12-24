/**
 * Waha WhatsApp API Types
 */

export interface WahaMessage {
    id: string;
    timestamp: number;
    from: string;
    to: string;
    body: string;
    fromMe: boolean;
    hasMedia: boolean;
    mediaUrl?: string;
    type: "chat" | "image" | "video" | "audio" | "document" | "sticker";
    // Additional fields from WAHA
    pushName?: string; // Sender's WhatsApp display name
    notifyName?: string; // Alternative name field
    participant?: string; // In groups, the actual sender
    // Nested data that may contain phone info
    _data?: {
        id?: {
            remote?: string; // Actual phone number like "628xxx"
            participant?: string;
        };
        notifyName?: string;
        from?: string;
        to?: string;
    };
}

export interface WahaWebhookPayload {
    event: "message" | "message.any" | "message.ack" | "state.change" | "group.join" | "group.leave";
    session: string;
    payload: WahaMessage;
}

export interface WahaSendMessageRequest {
    chatId: string;
    text: string;
    session?: string;
}

export interface WahaSendMessageResponse {
    id: string;
    timestamp: number;
    from: string;
    to: string;
    body: string;
}

export interface WahaSessionStatus {
    name: string;
    status: "STARTING" | "SCAN_QR_CODE" | "WORKING" | "FAILED" | "STOPPED";
    me?: {
        id: string;
        pushname: string;
    };
}

export interface WahaApiError {
    error: string;
    message: string;
}
