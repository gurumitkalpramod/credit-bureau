"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DisputeActionButton({
  disputeId,
  incidentId,
  action,
}: {
  disputeId: string;
  incidentId: string;
  action: "verify" | "reject";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onClick() {
    setLoading(true);
    await fetch("/api/admin/disputes/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ disputeId, incidentId, action }),
    });
    router.refresh();
  }

  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`px-4 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors ${
        action === "verify"
          ? "bg-orange-600 text-white hover:bg-orange-700"
          : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
      }`}
    >
      {loading ? "..." : action === "verify" ? "Verify (Restore Active)" : "Reject Dispute"}
    </button>
  );
}
