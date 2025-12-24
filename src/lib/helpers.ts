import { format, formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

export function generateInvoiceId(): string {
  const date = new Date();
  const dateStr = format(date, "yyyyMMdd");
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `INV-${dateStr}-${random}`;
}

export function formatCurrency(amount: number | string | { toNumber?: () => number }): string {
  let num: number;
  if (typeof amount === "object" && amount !== null && "toNumber" in amount) {
    num = (amount as { toNumber: () => number }).toNumber();
  } else if (typeof amount === "string") {
    num = parseFloat(amount);
  } else {
    num = amount as number;
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatNumber(num: number | string): string {
  const n = typeof num === "string" ? parseFloat(num) : num;
  return new Intl.NumberFormat("id-ID").format(n);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "dd MMM yyyy, HH:mm", { locale: id });
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "dd MMM yyyy", { locale: id });
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: id });
}

export function calculateProfit(priceSell: number, priceModal: number): number {
  return priceSell - priceModal;
}

export function calculateMargin(priceSell: number, priceModal: number): number {
  if (priceModal === 0) return 0;
  return ((priceSell - priceModal) / priceModal) * 100;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.substring(0, length) + "...";
}

export function validatePhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, "");
  return cleaned.length >= 10 && cleaned.length <= 15;
}

export function formatPhone(phone: string): string {
  let cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.substring(1);
  }
  if (!cleaned.startsWith("62")) {
    cleaned = "62" + cleaned;
  }
  return cleaned;
}

export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function validateInstagramUsername(username: string): boolean {
  const re = /^[a-zA-Z0-9._]{1,30}$/;
  return re.test(username);
}

export function extractUsername(input: string): string {
  let cleaned = input.trim();
  
  if (cleaned.includes("instagram.com/")) {
    const match = cleaned.match(/instagram\.com\/([^/?]+)/);
    if (match) cleaned = match[1];
  }
  
  if (cleaned.includes("tiktok.com/@")) {
    const match = cleaned.match(/tiktok\.com\/@([^/?]+)/);
    if (match) cleaned = match[1];
  }
  
  cleaned = cleaned.replace(/^@/, "");
  
  return cleaned;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    PROCESSING: "bg-blue-100 text-blue-800",
    IN_PROGRESS: "bg-indigo-100 text-indigo-800",
    COMPLETED: "bg-green-100 text-green-800",
    PARTIAL: "bg-orange-100 text-orange-800",
    CANCELLED: "bg-gray-100 text-gray-800",
    REFUNDED: "bg-purple-100 text-purple-800",
    ERROR: "bg-red-100 text-red-800",
    UNPAID: "bg-yellow-100 text-yellow-800",
    PAID: "bg-green-100 text-green-800",
    EXPIRED: "bg-gray-100 text-gray-800",
    SUCCESS: "bg-green-100 text-green-800",
    FAILED: "bg-red-100 text-red-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: "Menunggu",
    PROCESSING: "Diproses",
    IN_PROGRESS: "Berjalan",
    COMPLETED: "Selesai",
    PARTIAL: "Sebagian",
    CANCELLED: "Dibatalkan",
    REFUNDED: "Dikembalikan",
    ERROR: "Error",
    UNPAID: "Belum Bayar",
    PAID: "Sudah Bayar",
    EXPIRED: "Kadaluarsa",
    SUCCESS: "Sukses",
    FAILED: "Gagal",
  };
  return labels[status] || status;
}

export function getPlatformIcon(platform: string): string {
  const icons: Record<string, string> = {
    INSTAGRAM: "📸",
    TIKTOK: "🎵",
    FACEBOOK: "👤",
    YOUTUBE: "▶️",
    TWITTER: "🐦",
    TELEGRAM: "✈️",
    SPOTIFY: "🎧",
    SHOPEE: "🛒",
    TOKOPEDIA: "🏪",
    OTHER: "🌐",
  };
  return icons[platform] || "🌐";
}

// Clean URL by removing query parameters (?...) and hash fragments (#...)
export function cleanUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    // Return URL without query params and hash
    return `${urlObj.origin}${urlObj.pathname}`;
  } catch {
    // If URL parsing fails, try simple string manipulation
    return url.split('?')[0].split('#')[0];
  }
}

// Format target URL based on platform
export function formatTargetUrl(target: string, platform: string): string {
  // Trim whitespace
  const trimmedTarget = target.trim();
  
  // If already a URL, clean it (remove query params & hash) and return
  if (trimmedTarget.startsWith("http://") || trimmedTarget.startsWith("https://")) {
    return cleanUrl(trimmedTarget);
  }

  // Remove @ symbol if present
  const cleanTarget = trimmedTarget.replace(/^@/, "").trim();

  // Platform-specific URL formatting
  const platformUrls: Record<string, string> = {
    INSTAGRAM: `https://www.instagram.com/${cleanTarget}`,
    TIKTOK: `https://www.tiktok.com/@${cleanTarget}`,
    FACEBOOK: `https://www.facebook.com/${cleanTarget}`,
    YOUTUBE: `https://www.youtube.com/@${cleanTarget}`,
    TWITTER: `https://twitter.com/${cleanTarget}`,
    TELEGRAM: `https://t.me/${cleanTarget}`,
    SPOTIFY: trimmedTarget, // Spotify needs specific URL format
    SHOPEE: trimmedTarget,
    TOKOPEDIA: trimmedTarget,
  };

  return platformUrls[platform] || trimmedTarget;
}
