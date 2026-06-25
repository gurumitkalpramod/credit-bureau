"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SubmitPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    hospitalName: "",
    amount: "",
    invoiceNumber: "",
    daysOverdue: "",
    chequeBounce: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function update(field: string, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/incidents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, cityId: "hyderabad" }),
    });
    const data = await res.json();
    setLoading(false);

    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) { setError(data.error); return; }

    setSuccess(true);
  }

  if (success) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-sm w-full text-center space-y-4">
          <div className="text-green-600 text-5xl">✓</div>
          <h2 className="text-xl font-bold">Incident Reported / నివేదించబడింది</h2>
          <p className="text-gray-500 text-sm">
            Your report has been submitted. It will be reviewed and made visible to members.
          </p>
          <button
            onClick={() => { setSuccess(false); setForm({ hospitalName: "", amount: "", invoiceNumber: "", daysOverdue: "", chequeBounce: false }); }}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
          >
            Submit Another / మరొకటి నివేదించు
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="max-w-lg mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Report Incident / సమస్య నివేదించు</h1>
          <p className="text-gray-500 text-sm mt-1">
            Free for all members. Reports help protect other distributors.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hospital Name / ఆసుపత్రి పేరు *
            </label>
            <input
              type="text"
              required
              value={form.hospitalName}
              onChange={(e) => update("hospitalName", e.target.value)}
              placeholder="e.g. Yashoda Hospital Secunderabad"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Outstanding Amount (₹) / బకాయి మొత్తం *
            </label>
            <input
              type="number"
              required
              min="1"
              value={form.amount}
              onChange={(e) => update("amount", e.target.value)}
              placeholder="50000"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Invoice Number / ఇన్వాయిస్ నంబర్ *
            </label>
            <input
              type="text"
              required
              value={form.invoiceNumber}
              onChange={(e) => update("invoiceNumber", e.target.value)}
              placeholder="INV-2024-001"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Days Overdue / ఎన్ని రోజులు ఆలస్యం *
            </label>
            <input
              type="number"
              required
              min="1"
              value={form.daysOverdue}
              onChange={(e) => update("daysOverdue", e.target.value)}
              placeholder="45"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="chequeBounce"
              checked={form.chequeBounce}
              onChange={(e) => update("chequeBounce", e.target.checked)}
              className="h-4 w-4 text-blue-600 rounded"
            />
            <label htmlFor="chequeBounce" className="text-sm text-gray-700">
              Cheque bounced / చెక్ బౌన్స్ అయింది
            </label>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-xs text-gray-500">
            By submitting, I confirm this information is accurate to the best of my knowledge.
            False reports may result in account suspension.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold disabled:opacity-50 hover:bg-blue-700 transition-colors"
          >
            {loading ? "Submitting..." : "Submit Report / నివేదించు"}
          </button>
        </form>
      </div>
    </main>
  );
}
