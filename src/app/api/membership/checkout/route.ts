import { NextResponse } from "next/server";
import { getDistributorFromRequest } from "@/lib/auth/session";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST() {
  const distributorId = await getDistributorFromRequest();
  if (!distributorId) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const order = await razorpay.orders.create({
    amount: 300000, // ₹3,000 in paise
    currency: "INR",
    notes: { distributorId },
  });

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    keyId: process.env.RAZORPAY_KEY_ID,
    distributorId,
  });
}
