"use client";

import { useState } from "react";

export default function MembershipPage() {
  const [loading, setLoading] = useState(false);

  async function startPayment() {
    setLoading(true);
    // Razorpay checkout
    const res = await fetch("/api/membership/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }

    const data = await res.json();
    setLoading(false);

    if (!data.orderId) {
      alert("Error creating order. Try again.");
      return;
    }

    // Load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    document.body.appendChild(script);

    script.onload = () => {
      // @ts-expect-error Razorpay global
      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: "Pharma Credit Bureau",
        description: "Annual Membership",
        order_id: data.orderId,
        notes: { distributorId: data.distributorId },
        handler: () => {
          window.location.href = "/dashboard?payment=success";
        },
      });
      rzp.open();
    };
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-sm w-full space-y-6 text-center">
        <div>
          <h1 className="text-2xl font-bold">Join the Bureau</h1>
          <p className="mt-1 text-gray-500 text-sm">సభ్యత్వం తీసుకోండి</p>
        </div>

        <div className="bg-white border-2 border-blue-200 rounded-2xl p-6 space-y-4">
          <div className="text-4xl font-bold text-blue-600">₹3,000</div>
          <div className="text-gray-500 text-sm">per year / సంవత్సరానికి</div>

          <ul className="text-sm text-left space-y-2 text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              Unlimited hospital searches / అన్ని ఆసుపత్రులను వెతకండి
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              Full incident details — amounts, invoices, dates
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              Email alerts when hospitals you&apos;ve dealt with get flagged
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              Free incident submission always included
            </li>
          </ul>

          <button
            onClick={startPayment}
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold disabled:opacity-50 hover:bg-blue-700 transition-colors"
          >
            {loading ? "Loading..." : "Pay ₹3,000 via UPI / Razorpay"}
          </button>
        </div>

        <p className="text-xs text-gray-400">
          Secure payment via Razorpay. Annual renewal required.
        </p>
      </div>
    </main>
  );
}
