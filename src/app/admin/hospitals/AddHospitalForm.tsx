"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddHospitalForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/hospitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ canonicalName: name.trim() }),
    });
    if (res.ok) {
      setName("");
      router.refresh();
    } else {
      const d = await res.json();
      setError(d.error || "Error.");
    }
    setLoading(false);
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Add canonical hospital name"
        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-blue-700"
      >
        {loading ? "..." : "Add"}
      </button>
      {error && <p className="text-red-500 text-sm self-center">{error}</p>}
    </form>
  );
}
