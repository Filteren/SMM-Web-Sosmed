"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DebugSyncPage() {
  const [orderId, setOrderId] = useState("");
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function testSync() {
    if (!orderId) return;
    
    setLoading(true);
    setResult("");
    
    try {
      const res = await fetch("/api/orders/debug-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setResult(`Error: ${error}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Debug Sync Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Masukkan Order ID (contoh: INV-20251206-43BML6)"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
            />
            <Button onClick={testSync} disabled={loading || !orderId}>
              {loading ? "Loading..." : "Test Sync"}
            </Button>
          </div>
          
          {result && (
            <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded-lg overflow-auto text-xs max-h-[600px]">
              {result}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
