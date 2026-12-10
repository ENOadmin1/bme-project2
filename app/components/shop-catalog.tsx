"use client";

import { useEffect, useMemo, useState } from "react";
import PricingTable from "./pricing-table";
import type { ShopProductView } from "../../lib/shop-products";
import type { PriceItem } from "../../lib/pricing";
import { getBmeWhatsAppUrl } from "../../lib/contact";

type ShopCatalogProps = {
  products: ShopProductView[];
  whatsappNumber: string;
  catalogMessage?: string;
};

type CartLine = { productId: string; size: string; quantity: number };
type Cart = Record<string, CartLine>;

const cartStorageKey = "bme-shop-cart";

const apparelSizes = ["XS", "S", "M", "L", "XL", "XXL"];

const shopExplorationAreas = [
  { title: "BME apparel", description: "Browse the design gallery below and ask about current stock, sizes, and colours." },
  { title: "Training accessories", description: "Ask BME whether bottles, towels, mats, or other training essentials are available." },
  { title: "Wellness and refreshments", description: "Contact BME to check on drinks, healthy foods, and nutrition products." },
];

function getSizeOptions(product: ShopProductView) {
  const name = `${product.name} ${product.slug}`.toLowerCase();
  if (/sock/.test(name)) return ["S/M", "L/XL"];
  if (/short|hoodie|polo|shirt|tank|singlet|jogger|wear|legging|jersey|vest|sweater/.test(name)) return apparelSizes;
  return undefined;
}

function getCartLineKey(productId: string, size: string) {
  return size ? `${productId}::${size}` : productId;
}

function readCart(value: unknown, products: ShopProductView[]): Cart {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};

  const productsById = new Map(products.map((product) => [product.id, product]));
  const cart: Cart = {};
  for (const [key, entryValue] of Object.entries(value)) {
    if (typeof entryValue === "number") {
      const product = productsById.get(key);
      if (product && !getSizeOptions(product) && Number.isInteger(entryValue) && entryValue > 0 && entryValue <= 99) {
        cart[key] = { productId: key, size: "", quantity: entryValue };
      }
      continue;
    }
    if (typeof entryValue !== "object" || entryValue === null || !("productId" in entryValue) || !("size" in entryValue) || !("quantity" in entryValue)) continue;
    const line = entryValue as { productId?: unknown; size?: unknown; quantity?: unknown };
    if (typeof line.productId !== "string" || typeof line.size !== "string" || typeof line.quantity !== "number") continue;
    const product = productsById.get(line.productId);
    const sizes = product ? getSizeOptions(product) : undefined;
    if (
      !product
      || key !== getCartLineKey(line.productId, line.size)
      || (sizes ? !sizes.includes(line.size) : line.size !== "")
      || !Number.isInteger(line.quantity)
      || line.quantity < 1
      || line.quantity > 99
    ) continue;
    cart[key] = { productId: line.productId, size: line.size, quantity: line.quantity };
  }
  return cart;
}

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ShopCatalog({ products, whatsappNumber, catalogMessage }: ShopCatalogProps) {
  const [cart, setCart] = useState<Cart>({});
  const [cartReady, setCartReady] = useState(false);
  const [cartNotice, setCartNotice] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(cartStorageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        setCart(readCart(parsed, products));
      }
    } catch (error) {
      console.error("Could not restore the BME cart", error);
      setCartNotice("Your saved cart could not be restored. You can add the products again.");
    } finally {
      setCartReady(true);
    }
  }, [products]);

  useEffect(() => {
    if (!cartReady) return;
    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch (error) {
      console.error("Could not save the BME cart", error);
      setCartNotice("Your cart is only saved for this visit in this browser.");
    }
  }, [cart, cartReady]);

  const pricingItems = useMemo<PriceItem[]>(
    () => products.map((product) => ({
      id: product.id,
      name: product.name,
      amount: product.price_ngn,
      description: product.description || "Ask BME to confirm product details and current availability.",
      imageUrl: product.imageUrl,
      sizeOptions: getSizeOptions(product),
    })),
    [products],
  );

  const cartItems = Object.entries(cart)
    .map(([key, line]) => ({
      key,
      line,
      product: products.find((product) => product.id === line.productId),
    }))
    .filter((item): item is { key: string; line: CartLine; product: ShopProductView } => Boolean(item.product));
  const itemCount = cartItems.reduce((total, item) => total + item.line.quantity, 0);
  const subtotal = cartItems.reduce((total, item) => total + item.product.price_ngn * item.line.quantity, 0);

  function addToCart(productId: string, size = "") {
    const key = getCartLineKey(productId, size);
    setCart((current) => ({
      ...current,
      [key]: {
        productId,
        size,
        quantity: Math.min((current[key]?.quantity ?? 0) + 1, 99),
      },
    }));
    const product = products.find((item) => item.id === productId);
    if (product) setCartNotice(`${product.name}${size ? ` (${size})` : ""} added to your cart.`);
  }

  function changeQuantity(lineKey: string, delta: number) {
    setCart((current) => {
      const nextLine = current[lineKey];
      if (!nextLine) return current;
      const nextQuantity = nextLine.quantity + delta;
      if (nextQuantity < 1) {
        const next = { ...current };
        delete next[lineKey];
        return next;
      }
      return { ...current, [lineKey]: { ...nextLine, quantity: Math.min(nextQuantity, 99) } };
    });
  }

  const orderMessage = [
    "Hello BME, I’d like to order:",
    ...cartItems.map(({ product, line }) => `- ${product.name}${line.size ? ` (size ${line.size})` : ""} x${line.quantity} — ${formatNaira(product.price_ngn * line.quantity)}`),
    `Estimated subtotal: ${formatNaira(subtotal)}`,
    "",
    "Please confirm current availability, sizes or options, delivery fee, and payment instructions. I have not paid online.",
  ].join("\n");
  const whatsappHref = getBmeWhatsAppUrl(whatsappNumber, orderMessage);
  const transferHref = getBmeWhatsAppUrl(
    whatsappNumber,
    itemCount > 0
      ? `${orderMessage}\n\nI would like to pay by bank transfer. Please confirm the final total and send the official transfer details before I make any payment.`
      : "Hello BME, I’d like to shop at BME and pay by bank transfer. Please share current product availability and the official account details. Please confirm the order total and delivery fee before I make any transfer.",
  );
  const generalWhatsAppHref = getBmeWhatsAppUrl(whatsappNumber, "Hello BME, I’d like to ask about products in the shop.");

  return (
    <div className="shop-commerce-layout">
      <div>
        {products.length > 0 && catalogMessage ? (
          <div className="shop-catalog-notice" role="status">
            <p>{catalogMessage}</p>
            <a className="button button-primary" href={generalWhatsAppHref} target="_blank" rel="noopener noreferrer">Chat with BME on WhatsApp <b aria-hidden="true">↗</b></a>
          </div>
        ) : null}
        {products.length > 0 ? (
          <PricingTable
            items={pricingItems}
            gridClassName="shop-prices"
            showImagePlaceholders
            onAddToCart={addToCart}
          />
        ) : (
          <section className="shop-empty-state" aria-labelledby="shop-empty-title">
            <div className="shop-empty-state-copy">
              <p className="eyebrow"><span /> Shop update</p>
              <h2 id="shop-empty-title">The online catalogue is empty right now.</h2>
              <p>{catalogMessage ?? "There are no products listed for online orders at the moment."}</p>
              <p>The apparel gallery below shows design references, not confirmed stock. Message BME to check products, sizes, prices, and delivery.</p>
              <a className="button button-primary" href={generalWhatsAppHref} target="_blank" rel="noopener noreferrer">
                Ask about shop products <b aria-hidden="true">↗</b>
              </a>
            </div>
            <div className="shop-empty-areas" aria-label="Product areas to ask BME about">
              {shopExplorationAreas.map((area) => (
                <article className="shop-empty-area" key={area.title}>
                  <h3>{area.title}</h3>
                  <p>{area.description}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      <aside className="shop-cart" aria-labelledby="shop-cart-title">
        <div className="shop-cart-heading">
          <div>
            <p className="eyebrow"><span /> Your selection</p>
            <h2 id="shop-cart-title">Cart</h2>
          </div>
          <span className="shop-cart-count" aria-label={`${itemCount} items in cart`}>{itemCount}</span>
        </div>

        {cartItems.length === 0 ? (
          <p className="shop-cart-empty">Your cart is empty. Add an item to start an order.</p>
        ) : (
          <ul className="shop-cart-items">
            {cartItems.map(({ key, product, line }) => (
              <li key={key}>
                <div className="shop-cart-item-copy">
                  <strong>{product.name}{line.size ? ` · ${line.size}` : ""}</strong>
                  <span>{formatNaira(product.price_ngn * line.quantity)}</span>
                </div>
                <div className="shop-quantity-control" aria-label={`Quantity for ${product.name}`}>
                  <button type="button" aria-label={`Remove one ${product.name}`} onClick={() => changeQuantity(key, -1)}>−</button>
                  <span>{line.quantity}</span>
                  <button type="button" aria-label={`Add one ${product.name}`} onClick={() => changeQuantity(key, 1)}>+</button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="shop-cart-subtotal">
          <span>Estimated subtotal</span>
          <strong>{formatNaira(subtotal)}</strong>
        </div>
        <a
          className={`button button-primary shop-whatsapp-button${itemCount === 0 ? " is-disabled" : ""}`}
          href={itemCount > 0 ? whatsappHref : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={itemCount === 0}
          onClick={(event) => {
            if (itemCount === 0) event.preventDefault();
          }}
        >
          Chat on WhatsApp to order <b aria-hidden="true">↗</b>
        </a>
        <a
          className="button button-ghost shop-transfer-button"
          href={transferHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          Request bank transfer details <b aria-hidden="true">↗</b>
        </a>
        <p className="shop-cart-disclaimer">Subtotal excludes delivery. BME confirms availability, delivery fee, and official bank details in WhatsApp. No payment is collected on this page.</p>
        {cartNotice && <p className="shop-cart-notice" role="status">{cartNotice}</p>}
      </aside>
    </div>
  );
}
