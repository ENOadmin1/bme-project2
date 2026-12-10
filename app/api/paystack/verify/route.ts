import { NextResponse } from "next/server";
import {
  getMembershipPayment,
  getPaystackTestSecret,
  supabaseServiceRpc,
  verifyPaystackTransaction,
} from "../../../../lib/paystack";
import { createSupabaseServerClient } from "../../../../lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("The payment reference was invalid.", 400);
  }
  if (
    typeof body !== "object"
    || body === null
    || !("reference" in body)
    || typeof body.reference !== "string"
    || !/^BME-[A-Za-z0-9-]{20,60}$/.test(body.reference)
  ) {
    return jsonError("The payment reference was invalid.", 400);
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return jsonError("Sign in to verify this payment.", 401);

  const secret = getPaystackTestSecret();
  if (!secret || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonError("Payment verification is temporarily unavailable.", 503);
  }

  try {
    const payment = await getMembershipPayment(body.reference);
    if (!payment || payment.member_id !== user.id) {
      return jsonError("That payment could not be found for your account.", 404);
    }
    if (payment.payment_status === "paid") {
      return NextResponse.json({ verified: true, activated: false });
    }
    if (payment.payment_status === "failed") {
      return jsonError("This payment was not completed. You can start a new checkout.", 409);
    }

    const transaction = await verifyPaystackTransaction(secret, body.reference);
    if (transaction.status !== "success") {
      if (transaction.status === "failed") {
        await supabaseServiceRpc("fail_paystack_membership_payment", {
          p_reference: body.reference,
        });
      }
      return jsonError("Paystack has not confirmed a successful payment.", 409);
    }
    if (
      transaction.reference !== body.reference
      || transaction.currency !== "NGN"
      || transaction.amount !== Number(payment.amount_ngn) * 100
    ) {
      console.error("Paystack verification did not match the BME payment record", {
        reference: body.reference,
      });
      return jsonError("The payment details could not be verified.", 409);
    }

    await supabaseServiceRpc("confirm_paystack_membership_payment", {
      p_reference: body.reference,
      p_amount_kobo: transaction.amount,
      p_currency: transaction.currency,
    });
    return NextResponse.json({ verified: true, activated: false });
  } catch (error) {
    console.error("Paystack payment verification failed", error);
    return jsonError("Payment verification is temporarily unavailable. Please refresh shortly.", 502);
  }
}
