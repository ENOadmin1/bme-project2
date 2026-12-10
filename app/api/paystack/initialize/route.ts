import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getPublicSiteContent } from "../../../../lib/site-content";
import { getPaystackTestSecret, supabaseServiceRpc } from "../../../../lib/paystack";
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
    return jsonError("The checkout request was invalid.", 400);
  }

  if (
    typeof body !== "object"
    || body === null
    || !("planName" in body)
    || typeof body.planName !== "string"
    || body.planName.length > 80
  ) {
    return jsonError("Choose a valid membership plan.", 400);
  }

  let supabase;
  try {
    supabase = await createSupabaseServerClient({ writable: true });
  } catch (error) {
    console.error("Paystack checkout could not access Supabase authentication", error);
    return jsonError("Online checkout is temporarily unavailable.", 503);
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return jsonError("Sign in to your BME account before paying.", 401);
  if (!user.email) return jsonError("Add a verified email to your BME account before paying.", 400);

  const siteContent = await getPublicSiteContent();
  const plan = siteContent.membershipPlans.find((candidate) => candidate.name === body.planName);
  if (!plan || !Number.isSafeInteger(plan.amount) || plan.amount < 1 || plan.amount > 21474836) {
    return jsonError("That membership plan is unavailable for online checkout.", 400);
  }

  const secret = getPaystackTestSecret();
  if (!secret || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonError("Paystack test checkout has not been configured yet.", 503);
  }

  const reference = `BME-${randomUUID()}`;
  try {
    await supabaseServiceRpc("create_paystack_membership_payment", {
      p_member_id: user.id,
      p_plan_name: plan.name,
      p_amount_ngn: plan.amount,
      p_reference: reference,
    });
  } catch (error) {
    console.error("Could not create pending BME membership payment", error);
    return jsonError("Could not start checkout. Please try again or contact BME.", 503);
  }

  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (!siteUrl) throw new Error("The public site URL is not configured.");
    const origin = new URL(siteUrl);
    if (origin.protocol !== "https:" && origin.hostname !== "localhost") {
      throw new Error("The public site URL must use HTTPS.");
    }

    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: user.email,
        amount: plan.amount * 100,
        currency: "NGN",
        reference,
        callback_url: new URL("/payment/complete", origin).toString(),
        metadata: {
          member_id: user.id,
          plan_name: plan.name,
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const result = await response.json() as {
      status?: boolean;
      data?: { authorization_url?: string; reference?: string };
    };
    if (
      !response.ok
      || result.status !== true
      || result.data?.reference !== reference
      || typeof result.data.authorization_url !== "string"
    ) {
      throw new Error(`Paystack checkout initialization failed (${response.status}).`);
    }
    return NextResponse.json({
      authorizationUrl: result.data.authorization_url,
      reference,
    });
  } catch (error) {
    try {
      await supabaseServiceRpc("fail_paystack_membership_payment", {
        p_reference: reference,
      });
    } catch (failureError) {
      console.error("Could not mark failed BME checkout", failureError);
    }
    console.error("Paystack checkout initialization failed", error);
    return jsonError("Paystack could not start checkout. Please try again.", 502);
  }
}
