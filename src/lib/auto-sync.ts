// Auto Sync Service - Singleton Pattern
// This service runs in the background and syncs order statuses from v1pedia

const API_URL = process.env.V1PEDIA_API_URL || "https://v1pedia.com/api";
const API_ID = process.env.V1PEDIA_API_ID || "";
const API_KEY = process.env.V1PEDIA_API_KEY || "";
const SECRET_KEY = process.env.V1PEDIA_SECRET_KEY || "";
const SYNC_INTERVAL = parseInt(process.env.AUTO_SYNC_INTERVAL || "60000");

// Use global to persist across hot reloads in development
const globalForSync = globalThis as unknown as {
  autoSyncInterval: NodeJS.Timeout | null;
  autoSyncRunning: boolean;
  autoSyncStarted: boolean;
};

globalForSync.autoSyncInterval = globalForSync.autoSyncInterval ?? null;
globalForSync.autoSyncRunning = globalForSync.autoSyncRunning ?? false;
globalForSync.autoSyncStarted = globalForSync.autoSyncStarted ?? false;

// Map v1pedia status to our status
type OrderStatus = "PENDING" | "PROCESSING" | "IN_PROGRESS" | "COMPLETED" | "ERROR" | "CANCELLED" | "PARTIAL";

function mapStatus(v1pediaStatus: string): OrderStatus {
  const statusMap: Record<string, OrderStatus> = {
    "Pending": "PENDING",
    "Processing": "PROCESSING",
    "In progress": "IN_PROGRESS",
    "Completed": "COMPLETED",
    "Success": "COMPLETED",
    "Complete": "COMPLETED",
    "Partial": "PARTIAL",
    "Canceled": "CANCELLED",
    "Cancelled": "CANCELLED",
    "Refunded": "CANCELLED",
    "Error": "ERROR",
    "Fail": "ERROR",
    "Failed": "ERROR",
  };
  return statusMap[v1pediaStatus] || "PROCESSING";
}

async function syncOrders() {
  if (globalForSync.autoSyncRunning) {
    return { skipped: true, reason: "Already running" };
  }

  globalForSync.autoSyncRunning = true;
  const startTime = new Date();
  console.log("[AutoSync] Starting sync at", startTime.toISOString());

  try {
    // Dynamic import to avoid issues
    const { default: prisma } = await import("@/lib/prisma");
    
    const orders = await prisma.order.findMany({
      where: {
        providerOrderId: { not: null },
        status: { in: ["PENDING", "PROCESSING", "IN_PROGRESS"] },
        paymentStatus: "PAID",
      },
      select: {
        id: true,
        providerOrderId: true,
        status: true,
      },
    });

    if (orders.length === 0) {
      console.log("[AutoSync] No orders to sync");
      return { synced: 0, updated: 0, total: 0 };
    }

    let synced = 0;
    let updated = 0;

    for (const order of orders) {
      try {
        const params = new URLSearchParams({
          api_id: API_ID,
          api_key: API_KEY,
          secret_key: SECRET_KEY,
          id: order.providerOrderId!,
        });

        const response = await fetch(`${API_URL}/status`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: params.toString(),
        });

        const data = await response.json();

        if (data.response && data.data && data.data.status) {
          const newStatus = mapStatus(data.data.status);
          
          if (newStatus !== order.status) {
            await prisma.order.update({
              where: { id: order.id },
              data: {
                status: newStatus,
                startCount: data.data.start_count !== undefined ? 
                  (typeof data.data.start_count === 'number' ? data.data.start_count : parseInt(String(data.data.start_count))) : 
                  undefined,
                remains: data.data.remains !== undefined ? 
                  (typeof data.data.remains === 'number' ? data.data.remains : parseInt(String(data.data.remains))) : 
                  undefined,
              },
            });
            console.log(`[AutoSync] ${order.id}: ${order.status} -> ${newStatus}`);
            updated++;
          }
          synced++;
        }
      } catch (error) {
        console.error(`[AutoSync] Error syncing ${order.id}:`, error);
      }

      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log(`[AutoSync] Complete: ${synced}/${orders.length} synced, ${updated} updated`);
    return { synced, updated, total: orders.length };
  } catch (error) {
    console.error("[AutoSync] Error:", error);
    return { error: String(error) };
  } finally {
    globalForSync.autoSyncRunning = false;
  }
}

export function startAutoSync() {
  if (globalForSync.autoSyncStarted) {
    return { status: "already_running", interval: SYNC_INTERVAL };
  }

  console.log(`[AutoSync] Starting with interval ${SYNC_INTERVAL}ms (${SYNC_INTERVAL / 1000}s)`);
  
  globalForSync.autoSyncStarted = true;
  
  // Run immediately
  syncOrders();
  
  // Then run at interval
  globalForSync.autoSyncInterval = setInterval(syncOrders, SYNC_INTERVAL);
  
  return { status: "started", interval: SYNC_INTERVAL };
}

export function stopAutoSync() {
  if (globalForSync.autoSyncInterval) {
    clearInterval(globalForSync.autoSyncInterval);
    globalForSync.autoSyncInterval = null;
    globalForSync.autoSyncStarted = false;
    console.log("[AutoSync] Stopped");
    return { status: "stopped" };
  }
  return { status: "not_running" };
}

export function getAutoSyncStatus() {
  return {
    started: globalForSync.autoSyncStarted,
    running: globalForSync.autoSyncRunning,
    interval: SYNC_INTERVAL,
  };
}

export { syncOrders };
