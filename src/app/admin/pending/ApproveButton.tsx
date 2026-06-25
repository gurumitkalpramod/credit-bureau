"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ApproveButton({
  incidentId,
  action,
}: {
  incidentId: string;
  action: "approve" | "reject";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onClick() {
    setLoading(true);
    await fetch("/api/admin/incidents/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ incidentId, action }),
    });
    router.refresh();
  }

  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`px-4 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors ${
        action === "approve"
          ? "bg-green-600 text-white hover:bg-green-700"
          : "bg-white border border-red-300 text-red-600 hover:bg-red-50"
      }`}
    >
      {loading ? "..." : action === "approve" ? "Approve" : "Reject (Archive)"}
    </button>
  );
}
