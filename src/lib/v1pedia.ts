import { apiCache, CACHE_TTL } from "./cache";

const API_URL = process.env.V1PEDIA_API_URL || "https://v1pedia.com/api";
const API_ID = process.env.V1PEDIA_API_ID || "";
const API_KEY = process.env.V1PEDIA_API_KEY || "";
const SECRET_KEY = process.env.V1PEDIA_SECRET_KEY || "";

export interface V1PediaService {
  id: number;
  service_name: string;
  type: string;
  category_id: number;
  category_name: string;
  price: number;
  rate: number;
  min: number;
  max: number;
  refill: boolean;
  cancel: boolean;
  description?: string;
  // Note: average_time tidak tersedia dari API V1pedia, harus diinput manual
}

export interface V1PediaOrderResponse {
  response: boolean;
  data: {
    id?: number;        // Order ID from v1pedia
    order_id?: number;  // Alternative field name
    price?: number;     // Price charged
    msg?: string;
  };
}

export interface V1PediaStatusResponse {
  response: boolean;
  data: {
    id?: number;
    price?: number;
    charge?: string | number;
    start_count?: string | number;
    status?: string;
    remains?: string | number;
    currency?: string;
    msg?: string;
  };
}

export interface V1PediaBalanceResponse {
  response: boolean;
  data: {
    balance?: number;
    msg?: string;
  };
}

interface V1PediaApiResponse<T> {
  response: boolean;
  data: T;
}

async function apiRequest<T>(endpoint: string, extraParams: Record<string, unknown> = {}): Promise<V1PediaApiResponse<T>> {
  const params = new URLSearchParams({
    api_id: API_ID,
    api_key: API_KEY,
    secret_key: SECRET_KEY,
    ...Object.fromEntries(
      Object.entries(extraParams).map(([k, v]) => [k, String(v)])
    ),
  });

  console.log(`[v1pedia] Request to ${endpoint}:`, Object.fromEntries(params.entries()));

  const response = await fetch(`${API_URL}/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  const result = await response.json();
  console.log(`[v1pedia] Response from ${endpoint}:`, result);
  
  if (!result.response) {
    throw new Error(result.data?.msg || result.msg || "Unknown API error");
  }

  return result;
}

export async function getServices(skipCache = false): Promise<V1PediaService[]> {
  const cacheKey = "v1pedia_services";
  
  if (!skipCache) {
    const cached = apiCache.get<V1PediaService[]>(cacheKey);
    if (cached) return cached;
  }
  
  const result = await apiRequest<V1PediaService[]>("services");
  apiCache.set(cacheKey, result.data, CACHE_TTL.SERVICES);
  return result.data;
}

export function clearServicesCache(): void {
  apiCache.delete("v1pedia_services");
}

export async function addOrder(
  serviceId: number,
  target: string,
  quantity: number
): Promise<V1PediaOrderResponse> {
  return apiRequest<V1PediaOrderResponse["data"]>("order", {
    service: serviceId,
    target: target,
    quantity: quantity,
  }) as unknown as V1PediaOrderResponse;
}

export async function getOrderStatus(orderId: number): Promise<V1PediaStatusResponse> {
  return apiRequest<V1PediaStatusResponse["data"]>("status", {
    id: orderId,
  }) as unknown as V1PediaStatusResponse;
}

export async function getMultipleOrderStatus(
  orderIds: number[]
): Promise<Record<string, V1PediaStatusResponse>> {
  const result = await apiRequest<Record<string, V1PediaStatusResponse["data"]>>("status", {
    orders: orderIds.join(","),
  });
  return result.data as unknown as Record<string, V1PediaStatusResponse>;
}

export async function getBalance(skipCache = false): Promise<V1PediaBalanceResponse> {
  const cacheKey = "v1pedia_balance";
  
  if (!skipCache) {
    const cached = apiCache.get<V1PediaBalanceResponse>(cacheKey);
    if (cached) return cached;
  }
  
  const result = await apiRequest<V1PediaBalanceResponse["data"]>("profile") as unknown as V1PediaBalanceResponse;
  apiCache.set(cacheKey, result, CACHE_TTL.BALANCE);
  return result;
}

export function clearBalanceCache(): void {
  apiCache.delete("v1pedia_balance");
}

export async function refillOrder(orderId: number): Promise<{ response: boolean; data: { refill?: number; msg?: string } }> {
  return apiRequest<{ refill?: number; msg?: string }>("refill", {
    order: orderId,
  });
}

export async function cancelOrder(orderId: number): Promise<{ response: boolean; data: { cancel?: number; msg?: string } }> {
  return apiRequest<{ cancel?: number; msg?: string }>("cancel", {
    order: orderId,
  });
}

export function parseRate(rate: string | number): number {
  return typeof rate === 'number' ? rate : (parseFloat(rate) || 0);
}

export function calculatePrice(rate: number, quantity: number): number {
  return (rate * quantity) / 1000;
}

export function extractPlatform(category: string): string {
  const lowerCategory = category.toLowerCase();
  if (lowerCategory.includes("instagram")) return "INSTAGRAM";
  if (lowerCategory.includes("tiktok")) return "TIKTOK";
  if (lowerCategory.includes("facebook")) return "FACEBOOK";
  if (lowerCategory.includes("youtube")) return "YOUTUBE";
  if (lowerCategory.includes("twitter") || lowerCategory.includes("x ")) return "TWITTER";
  if (lowerCategory.includes("telegram")) return "TELEGRAM";
  if (lowerCategory.includes("spotify")) return "SPOTIFY";
  if (lowerCategory.includes("shopee")) return "SHOPEE";
  if (lowerCategory.includes("tokopedia")) return "TOKOPEDIA";
  return "OTHER";
}
