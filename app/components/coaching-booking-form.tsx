"use client";

import { useState, type FormEvent } from "react";
import type { SiteCoachingService } from "../../lib/site-content";

function formatNgn(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CoachingBookingForm({
  services,
  email,
}: {
  services: SiteCoachingService[];
  email: string;
}) {
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [packageIndex, setPackageIndex] = useState("0");
  const [deliveryMode, setDeliveryMode] = useState(services[0]?.deliveryModes[0] ?? "Offline");
  const [requestUrl, setRequestUrl] = useState("");
  const selectedService = services.find((service) => service.id === serviceId);
  const selectedPackage = selectedService?.packages[Number(packageIndex)];

  function createRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedService || !selectedPackage) return;

    const formData = new FormData(event.currentTarget);
    const fullName = `${String(formData.get("firstName") ?? "").trim()} ${String(formData.get("lastName") ?? "").trim()}`.trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const preferredDate = String(formData.get("preferredDate") ?? "").trim() || "Flexible";
    const preferredTime = String(formData.get("preferredTime") ?? "").trim() || "Flexible";
    const goals = String(formData.get("goals") ?? "").trim() || "I’d like to discuss my goals with BME.";
    const message = [
      "Hello BME, I’d like to request a coaching booking.",
      `Name: ${fullName}`,
      `Phone: ${phone}`,
      `Email: ${email}`,
      `Service: ${selectedService.title}`,
      `Package: ${selectedPackage.name}`,
      `Delivery: ${deliveryMode}`,
      `Preferred date/time: ${preferredDate} / ${preferredTime}`,
      `Goal: ${goals}`,
      `Proposed price: ${formatNgn(selectedPackage.amountNgn)} (please confirm)`,
      "Please confirm coach availability, final price, and payment instructions. I understand this request does not reserve or confirm an appointment.",
    ].join("\n");

    const query = new URLSearchParams({
      subject: `BME coaching enquiry from ${fullName}`,
      body: message,
    });
    setRequestUrl(`mailto:${email}?${query.toString()}`);
  }

  if (services.length === 0) {
    return <p className="account-notice">Coaching bookings are not available right now. Please contact BME directly.</p>;
  }

  return (
    <form className="coaching-booking-form" onChange={() => setRequestUrl("")} onSubmit={createRequest}>
      <div className="coaching-booking-grid">
        <label>
          First name
          <input name="firstName" autoComplete="given-name" maxLength={40} required />
        </label>
        <label>
          Last name
          <input name="lastName" autoComplete="family-name" maxLength={40} required />
        </label>
        <label>
          Phone number
          <input name="phone" type="tel" autoComplete="tel" maxLength={25} required />
        </label>
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <label>
          Coaching service
          <select
            name="service"
            value={serviceId}
            onChange={(event) => {
              const nextService = services.find((service) => service.id === event.target.value);
              setServiceId(event.target.value);
              setPackageIndex("0");
              setDeliveryMode(nextService?.deliveryModes[0] ?? "Offline");
            }}
          >
            {services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}
          </select>
        </label>
        <label>
          Package
          <select name="package" value={packageIndex} onChange={(event) => setPackageIndex(event.target.value)}>
            {selectedService?.packages.map((item, index) => (
              <option key={`${item.name}-${index}`} value={index}>{item.name} · {formatNgn(item.amountNgn)}</option>
            ))}
          </select>
        </label>
        <label>
          Delivery preference
          <select
            name="deliveryMode"
            value={deliveryMode}
            onChange={(event) => setDeliveryMode(event.target.value)}
          >
            {selectedService?.deliveryModes.map((mode) => <option key={mode}>{mode}</option>)}
          </select>
        </label>
        <label>
          Preferred date
          <input name="preferredDate" type="date" />
        </label>
        <label>
          Preferred time
          <input name="preferredTime" type="time" />
        </label>
        <label className="coaching-booking-goals">
          What would you like help with?
          <textarea name="goals" rows={3} maxLength={400} placeholder="Share a brief coaching goal. Please do not include medical or sensitive health details." />
        </label>
      </div>
      {selectedPackage && (
        <p className="coaching-booking-total" aria-live="polite">
          <span>Estimated package price</span>
          <strong>{formatNgn(selectedPackage.amountNgn)}</strong>
          <small>Proposed price from the BME brief; confirm the final price with BME before payment.</small>
        </p>
      )}
      <label className="coaching-booking-consent">
        <input type="checkbox" name="consent" required />
        <span>I agree to send these details to BME by email for follow-up. This request does not confirm or reserve a booking.</span>
      </label>
      <button className="button button-primary" type="submit">Prepare booking request <b aria-hidden="true">↗</b></button>
      {requestUrl && (
        <p className="coaching-booking-result" role="status">
          Your email request is ready. BME will confirm availability, coach assignment, and final price.
          {" "}
          <a href={requestUrl}>Open email draft ↗</a>
        </p>
      )}
    </form>
  );
}
