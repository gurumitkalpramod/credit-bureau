"use client";

import { useState } from "react";
import Link from "next/link";

type SearchResult = {
  id: string;
  canonicalName: string;
  incidentCount: number;
  incidents?: Array<{
    id: string;
    amount: number;
    invoiceNumber: string;
    daysOverdue: number;
    chequeBounce: boolean;
    status: string;
    createdAt: string;
    disputes: Array<{ status: string; hospitalResponse: string }>;
  }>;
};

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [paid, setPaid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function search() {
    if (query.length < 2) return;
    setLoading(true);
    setError("");
    setSearched(false);

    const res = await fetch(`/api/hospitals/search?q=${encodeURIComponent(query)}&city=hyderabad`);
    setLoading(false);
    setSearched(true);

    if (res.status === 401) {
      setError("Please login first.");
      return;
    }

    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }

    setResults(data.results);
    setPaid(data.paid);
  }

  function statusColor(status: string) {
    if (status === "ACTIVE") return "bg-red-100 text-red-700";
    if (status === "CONTESTED") return "bg-yellow-100 text-yellow-700";
    if (status.startsWith("RESOLVED")) return "bg-green-100 text-green-700";
    return "bg-gray-100 text-gray-600";
  }

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Search Hospital / ఆసుపత్రి వెతుకు</h1>
          <p className="text-gray-500 text-sm mt-1">
            Search by hospital name to see payment incidents.
          </p>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Hospital name / ఆసుపత్రి పేరు"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={search}
            disabled={query.length < 2 || loading}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold disabled:opacity-50 hover:bg-blue-700 transition-colors text-sm"
          >
            {loading ? "..." : "Search"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
            {error}{" "}
            {error.includes("login") && (
              <Link href="/login" className="underline font-medium">Login here</Link>
            )}
          </div>
        )}

        {searched && results.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No hospitals found matching &quot;{query}&quot;.
            <br />
            <span className="text-sm">If this is a new hospital, it will be added when you report an incident.</span>
          </div>
        )}

        {!paid && results.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm">
            <strong>Upgrade to see full details.</strong> You can see incident counts below.{" "}
            <Link href="/membership" className="text-blue-600 underline font-medium">
              Join for ₹3,000/year →
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {results.map((hospital) => (
            <div key={hospital.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <h2 className="font-semibold text-lg">{hospital.canonicalName}</h2>
                <span className={`text-sm font-medium px-2 py-1 rounded ${hospital.incidentCount > 0 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                  {hospital.incidentCount} incident{hospital.incidentCount !== 1 ? "s" : ""}
                </span>
              </div>

              {!paid ? (
                <p className="mt-2 text-sm text-gray-500">
                  <Link href="/membership" className="text-blue-600 underline">Upgrade</Link> to see amounts, invoice details, and distributor reports.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {hospital.incidents?.map((inc) => (
                    <div key={inc.id} className="border-t pt-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded font-medium ${statusColor(inc.status)}`}>
                          {inc.status.replace(/_/g, " ")}
                        </span>
                        {inc.chequeBounce && (
                          <span className="text-xs px-2 py-0.5 rounded bg-orange-100 text-orange-700 font-medium">
                            Cheque Bounce
                          </span>
                        )}
                        <span className="text-xs text-gray-400">
                          {new Date(inc.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                      <div className="mt-1 text-sm text-gray-700">
                        <span className="font-medium">₹{inc.amount.toLocaleString("en-IN")}</span>
                        {" · "}{inc.daysOverdue} days overdue
                        {" · "}Invoice #{inc.invoiceNumber}
                      </div>
                      {inc.disputes.length > 0 && (
                        <div className="mt-1 text-xs text-gray-500 bg-yellow-50 px-2 py-1 rounded">
                          Hospital response: {inc.disputes[0].hospitalResponse}
                        </div>
                      )}
                      <p className="mt-1 text-xs text-gray-400 italic">
                        This report was submitted by a member. Accuracy not verified by the platform.
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
