import type { Metadata } from "next";
import PaymentCompletion from "../../components/payment-completion";

export const metadata: Metadata = {
  title: "Payment status | BME — Body Mind Energy",
  robots: { index: false, follow: false },
};

export default function PaymentCompletePage({
  searchParams,
}: {
  searchParams: { reference?: string };
}) {
  return (
    <main className="payment-complete-page">
      <PaymentCompletion reference={searchParams.reference ?? ""} />
    </main>
  );
}
