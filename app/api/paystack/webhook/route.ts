import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import {
  getMembershipPayment,
  getPaystackTestSecret,
  supabaseServiceRpc,
  verifyPaystackTransaction,
} from "../../../../lib/paystack";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PaystackEvent = {
  event?: string;
  data?: { reference?: string };
};

function isValidSignature(body: string, signature: string, secret: string) {
  if (!/^[a-f0-9]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", secret).update(body).digest();
  const supplied = Buffer.from(signature, "hex");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export async function POST(request: Request) {
  const secret = getPaystackTestSecret();
  if (!secret || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature") ?? "";
  if (!isValidSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: PaystackEvent;
  try {
    event = JSON.parse(rawBody) as PaystackEvent;
  } catch {
    return NextResponse.json({ error: "Invalid webhook body." }, { status: 400 });
  }
  if (event.event !== "charge.success" || typeof event.data?.reference !== "string") {
    return NextResponse.json({ received: true });
  }

  try {
    const payment = await getMembershipPayment(event.data.reference);
    if (!payment) return NextResponse.json({ received: true });
    if (payment.payment_status === "paid") return NextResponse.json({ received: true });
    if (payment.payment_status === "failed") return NextResponse.json({ received: true });

    const transaction = await verifyPaystackTransaction(secret, event.data.reference);
    if (
      transaction.status !== "success"
      || transaction.reference !== event.data.reference
      || transaction.currency !== "NGN"
      || transaction.amount !== Number(payment.amount_ngn) * 100
    ) {
      console.error("Paystack webhook transaction did not match the BME payment record", {
        reference: event.data.reference,
      });
      return NextResponse.json({ error: "Transaction verification failed." }, { status: 400 });
    }

    await supabaseServiceRpc("confirm_paystack_membership_payment", {
      p_reference: event.data.reference,
      p_amount_kobo: transaction.amount,
      p_currency: transaction.currency,
    });
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Paystack webhook processing failed", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
