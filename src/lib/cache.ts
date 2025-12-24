interface CacheItem<T> {
  data: T;
  expiry: number;
}

class SimpleCache {
  private cache: Map<string, CacheItem<unknown>> = new Map();

  set<T>(key: string, data: T, ttlSeconds: number): void {
    this.cache.set(key, {
      data,
      expiry: Date.now() + ttlSeconds * 1000,
    });
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data as T;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }
}

export const apiCache = new SimpleCache();

// Cache TTL constants (in seconds)
export const CACHE_TTL = {
  SERVICES: 60 * 60, // 1 hour - services rarely change
  BALANCE: 5 * 60,   // 5 minutes - balance needs periodic refresh
  ORDER_STATUS: 60,  // 1 minute - order status needs more frequent updates
};
