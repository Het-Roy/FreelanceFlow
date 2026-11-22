"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Database } from "lucide-react";

export function DbStatusBanner() {
  const [seeding, setSeeding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSeed = async () => {
    setSeeding(true);
    setMessage(null);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setMessage("Database seeded! Refreshing workspace...");
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } else {
        setMessage(`Seed failed: ${json.error}`);
      }
    } catch {
      setMessage("Failed to reach seed endpoint. Check connection.");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="border-b border-neutral-200 bg-neutral-50 px-4 py-2.5 text-xs text-neutral-700 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Database className="w-3.5 h-3.5 text-neutral-500" />
        <span>
          FreelanceFlow Workspace · Connected to MongoDB
        </span>
      </div>
      <div className="flex items-center gap-2">
        {message && <span className="text-neutral-900 font-mono text-[11px]">{message}</span>}
        <Button
          size="sm"
          variant="outline"
          onClick={handleSeed}
          disabled={seeding}
          className="h-7 text-[11px] px-2.5 gap-1.5"
        >
          <RefreshCw className={`w-3 h-3 ${seeding ? "animate-spin" : ""}`} />
          {seeding ? "Seeding Data..." : "Load Demo Records"}
        </Button>
      </div>
    </div>
  );
}

