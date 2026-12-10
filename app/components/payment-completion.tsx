"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Result = "checking" | "verified" | "error";

export default function PaymentCompletion({ reference }: { reference: string }) {
  const [result, setResult] = useState<Result>("checking");
  const [message, setMessage] = useState("Checking the payment status with Paystack…");

  useEffect(() => {
    let active = true;
    if (!/^BME-[A-Za-z0-9-]{20,60}$/.test(reference)) {
      setResult("error");
      setMessage("The payment reference is missing or invalid.");
      return;
    }

    fetch("/api/paystack/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference }),
    })
      .then(async (response) => {
        const body = await response.json() as { verified?: boolean; error?: string };
        if (!response.ok || body.verified !== true) {
          throw new Error(body.error ?? "The payment could not be verified.");
        }
        return body;
      })
      .then(() => {
        if (!active) return;
        setResult("verified");
        setMessage("Your payment was verified. BME will review and activate your membership in your account.");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setResult("error");
        setMessage(error instanceof Error ? error.message : "The payment could not be verified.");
      });

    return () => {
      active = false;
    };
  }, [reference]);

  return (
    <section className="payment-complete-card" aria-live="polite">
      <p className="eyebrow"><span /> BME membership payment</p>
      <h1>{result === "verified" ? "Payment received." : result === "checking" ? "Verifying payment." : "Payment not verified."}</h1>
      <p>{message}</p>
      {result === "error" && <button className="button button-primary" type="button" onClick={() => window.location.reload()}>Check again</button>}
      {result === "verified" && <p className="member-form-note">A verified payment does not automatically activate a membership. Your membership status will update after BME reviews your plan and access dates.</p>}
      <Link className="button button-ghost" href="/account">Go to your account</Link>
    </section>
  );
}
