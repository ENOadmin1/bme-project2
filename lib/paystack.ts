import "server-only";

type PaystackEnvelope<T> = {
  status?: boolean;
  message?: string;
  data?: T;
};

export type PaystackVerification = {
  reference?: string;
  status?: string;
  amount?: number;
  currency?: string;
};

function getServiceConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("Supabase server-side payment configuration is missing.");
  }
  return { url: url.replace(/\/+$/, ""), serviceRoleKey };
}

export function getPaystackTestSecret() {
  if (process.env.PAYSTACK_TEST_MODE_ENABLED !== "true") return null;
  const secret = process.env.PAYSTACK_SECRET_KEY;
  return secret?.startsWith("sk_test_") ? secret : null;
}

export function isPaystackTestConfigured() {
  return Boolean(
    getPaystackTestSecret()
    && process.env.SUPABASE_SERVICE_ROLE_KEY
    && process.env.NEXT_PUBLIC_SUPABASE_URL
    && process.env.NEXT_PUBLIC_SITE_URL,
  );
}

export async function supabaseServiceRpc<T>(
  functionName: string,
  parameters: Record<string, unknown>,
): Promise<T> {
  const { url, serviceRoleKey } = getServiceConfig();
  const response = await fetch(`${url}/rest/v1/rpc/${functionName}`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(parameters),
    cache: "no-store",
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`Supabase payment operation failed (${response.status}): ${body.slice(0, 400)}`);
  }
  return (body ? JSON.parse(body) : null) as T;
}

export async function getMembershipPayment(reference: string) {
  const { url, serviceRoleKey } = getServiceConfig();
  const query = new URLSearchParams({
    select: "member_id,amount_ngn,payment_status",
    payment_reference: `eq.${reference}`,
    limit: "1",
  });
  const response = await fetch(`${url}/rest/v1/member_payments?${query}`, {
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
    cache: "no-store",
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Supabase payment lookup failed (${response.status}): ${body.slice(0, 400)}`);
  }
  const rows = await response.json() as Array<{
    member_id: string;
    amount_ngn: number;
    payment_status: "pending" | "paid" | "failed";
  }>;
  return rows[0] ?? null;
}

export async function verifyPaystackTransaction(secret: string, reference: string) {
  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${secret}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    },
  );
  const envelope = await response.json() as PaystackEnvelope<PaystackVerification>;
  if (!response.ok || envelope.status !== true || !envelope.data) {
    throw new Error(`Paystack transaction verification failed (${response.status}).`);
  }
  return envelope.data;
}
