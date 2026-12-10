"use client";

import { useEffect, useMemo, useState } from "react";
import { DEFAULT_MEMBERSHIP_PLANS, type PriceItem } from "../../lib/pricing";
import { getBmeWhatsAppUrl } from "../../lib/contact";
import PhotoPlaceholder from "./photo-placeholder";

type ExchangeRates = Record<string, number>;

function isExchangeRates(value: unknown): value is ExchangeRates {
  return typeof value === "object"
    && value !== null
    && "NGN" in value
    && value.NGN === 1
    && Object.values(value).every((rate) => typeof rate === "number" && Number.isFinite(rate) && rate > 0);
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

type PricingTableProps = {
  items?: PriceItem[];
  gridClassName?: string;
  showImagePlaceholders?: boolean;
  onAddToCart?: (productId: string, size?: string) => void;
  whatsappNumber?: string;
  actionLabel?: string;
  enableOnlineCheckout?: boolean;
  onlineCheckoutReady?: boolean;
};

export default function PricingTable({
  items = DEFAULT_MEMBERSHIP_PLANS,
  gridClassName = "",
  showImagePlaceholders = false,
  onAddToCart,
  whatsappNumber,
  actionLabel,
  enableOnlineCheckout = false,
  onlineCheckoutReady = false,
}: PricingTableProps) {
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const [currency, setCurrency] = useState("NGN");
  const [rateError, setRateError] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [checkoutPlan, setCheckoutPlan] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutNeedsSignIn, setCheckoutNeedsSignIn] = useState(false);

  async function startOnlineCheckout(planName: string) {
    if (!onlineCheckoutReady) return;
    setCheckoutPlan(planName);
    setCheckoutError("");
    setCheckoutNeedsSignIn(false);
    try {
      const response = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planName }),
      });
      const result = await response.json() as { authorizationUrl?: string; error?: string };
      if (!response.ok || typeof result.authorizationUrl !== "string") {
        setCheckoutNeedsSignIn(response.status === 401);
        setCheckoutError(result.error ?? "Could not start online checkout.");
        return;
      }
      window.location.assign(result.authorizationUrl);
    } catch (error) {
      console.error("Could not start Paystack checkout", error);
      setCheckoutError("Online checkout is temporarily unavailable. Please try again or contact BME.");
    } finally {
      setCheckoutPlan("");
    }
  }

  useEffect(() => {
    let active = true;

    fetch("/api/exchange-rates")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load exchange rates.");
        const data: unknown = await response.json();
        if (
          typeof data !== "object"
          || data === null
          || !("rates" in data)
          || !isExchangeRates(data.rates)
        ) {
          throw new Error("Currency rates returned an invalid response.");
        }
        return data.rates;
      })
      .then((loadedRates) => {
        if (active) {
          setRates(loadedRates);
        }
      })
      .catch(() => {
        if (active) setRateError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const currencies = useMemo(() => {
    if (!rates) return ["NGN"];
    return Object.keys(rates).filter((code) => /^[A-Z]{3}$/.test(code)).sort();
  }, [rates]);

  const displayName = useMemo(() => {
    if (typeof Intl.DisplayNames === "undefined") return (code: string) => code;
    const names = new Intl.DisplayNames(undefined, { type: "currency" });
    return (code: string) => `${names.of(code) ?? code} (${code})`;
  }, []);

  return (
    <>
      <label className="currency-select">
        Display currency
        <select
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}
          disabled={!rates}
        >
          {currencies.map((code) => (
            <option key={code} value={code}>{displayName(code)}</option>
          ))}
        </select>
      </label>
      <p className="currency-status">BME prices are set in NGN. Other currencies are estimates for display only.</p>
      <div className={`pricing-grid ${gridClassName}`.trim()}>
        {items.map((item) => {
          const rate = rates?.[currency];
          const converted = currency === "NGN" ? item.amount : rate ? item.amount * rate : null;
          const productId = item.id;
          const subscribeHref = whatsappNumber && actionLabel
            ? getBmeWhatsAppUrl(
              whatsappNumber,
              `Hello BME, I’d like to subscribe to the ${item.name} plan (${formatCurrency(item.amount, "NGN")}). ${item.description ? `${item.description} ` : ""}Please confirm availability, payment instructions, and how my membership will be activated.`,
            )
            : null;
          const transferHref = whatsappNumber && actionLabel
            ? getBmeWhatsAppUrl(
              whatsappNumber,
              `Hello BME, I’m interested in the ${item.name} membership plan (${formatCurrency(item.amount, "NGN")}). Please confirm availability and send the official bank-transfer account details. I will wait for your confirmation before making a payment.`,
            )
            : null;
          return (
            <article className="pricing-card" key={productId ?? item.name}>
              {item.imageUrl
                ? <img className="pricing-product-image" src={item.imageUrl} alt={item.name} />
                : showImagePlaceholders
                  ? <PhotoPlaceholder label={item.name} className="pricing-photo-placeholder" />
                  : null}
              <p>{item.name}</p>
              {item.description && <span className="pricing-product-description">{item.description}</span>}
              <strong>{converted === null ? "—" : formatCurrency(converted, currency)}</strong>
              {currency !== "NGN" && <span>{formatCurrency(item.amount, "NGN")} base price</span>}
              {item.sizeOptions && item.sizeOptions.length > 0 && productId && (
                <label className="product-size-select">
                  Size
                  <select
                    value={selectedSizes[productId] ?? ""}
                    onChange={(event) => setSelectedSizes((current) => ({ ...current, [productId]: event.target.value }))}
                    aria-label={`Select size for ${item.name}`}
                  >
                    <option value="">Choose a size</option>
                    {item.sizeOptions.map((size) => <option key={size} value={size}>{size}</option>)}
                  </select>
                </label>
              )}
              {onAddToCart && productId && (
                <button
                  className="pricing-add-button"
                  type="button"
                  disabled={Boolean(item.sizeOptions?.length && !selectedSizes[productId])}
                  onClick={() => onAddToCart(productId, selectedSizes[productId])}
                >
                  Add to cart <b aria-hidden="true">+</b>
                </button>
              )}
              {subscribeHref && transferHref && actionLabel && (
                <div className="pricing-card-actions">
                  <a className="pricing-subscribe-button" href={subscribeHref} target="_blank" rel="noopener noreferrer">
                    {actionLabel} <b aria-hidden="true">↗</b>
                  </a>
                  <a className="pricing-transfer-button" href={transferHref} target="_blank" rel="noopener noreferrer">
                    Request bank details <b aria-hidden="true">↗</b>
                  </a>
                </div>
              )}
              {enableOnlineCheckout && (
                <div className="pricing-card-actions pricing-online-actions">
                  <button
                    className="pricing-paystack-button"
                    type="button"
                    disabled={!onlineCheckoutReady || Boolean(checkoutPlan)}
                    onClick={() => void startOnlineCheckout(item.name)}
                  >
                    {checkoutPlan === item.name
                      ? "Opening secure checkout…"
                      : onlineCheckoutReady
                        ? "Pay online · test mode"
                        : "Online checkout setup pending"}
                    <b aria-hidden="true">↗</b>
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
      {checkoutError && (
        <p className="currency-status" role="alert">
          {checkoutError} {checkoutNeedsSignIn && <a href="/login">Sign in</a>}
        </p>
      )}
      {rateError && <p className="currency-status" role="status">Exchange rates are unavailable right now; prices are shown in NGN.</p>}
    </>
  );
}
