"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import BmeLogo from "./bme-logo";

const mainLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const catalogueGroups = [
  {
    title: "Train and restore",
    description: "Move with purpose and make space for wellbeing.",
    links: [
      { href: "/fitness", label: "Fitness", description: "Gym access, classes and training" },
      { href: "/wellness", label: "Wellness", description: "Movement, recovery and healthy habits" },
    ],
  },
  {
    title: "Personal support",
    description: "Find the right support for your goals.",
    links: [
      { href: "/coach", label: "Talk to a coach", description: "Ask about coaching and guidance" },
      { href: "/membership", label: "Membership", description: "Plans, prices and gym access" },
    ],
  },
  {
    title: "BME at work and in conversation",
    description: "Bring BME ideas to organisations and communities.",
    links: [
      { href: "/corporate-wellness", label: "Corporate wellness", description: "Workplace fitness and partnerships" },
      { href: "/talks", label: "BME Talks", description: "Conversations on growth and wellbeing" },
    ],
  },
  {
    title: "Explore more",
    description: "Discover products, learning and ways to connect.",
    links: [
      { href: "/shop", label: "Shop", description: "BME apparel and product enquiries" },
      { href: "/online-programmes", label: "Online programmes", description: "Digital fitness and learning" },
      { href: "/community", label: "Community", description: "Events and shared activities" },
      { href: "/education", label: "Education", description: "Learn about Body, Mind and Energy" },
      { href: "/media", label: "Media", description: "Stories, articles and BME content" },
    ],
  },
];

export default function SiteHeader() {
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const catalogueButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!catalogueOpen) return;

    const scrollY = window.scrollY;
    const previousBodyStyles = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
    };

    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";

    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setCatalogueOpen(false);
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;

      const focusableElements = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );
      if (focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousBodyStyles.overflow;
      document.body.style.position = previousBodyStyles.position;
      document.body.style.top = previousBodyStyles.top;
      document.body.style.width = previousBodyStyles.width;
      window.scrollTo(0, scrollY);
      catalogueButtonRef.current?.focus();
    };
  }, [catalogueOpen]);

  function closeCatalogue() {
    setCatalogueOpen(false);
  }

  return (
    <header className={`nav-shell${catalogueOpen ? " is-catalogue-open" : ""}`}>
      <Link className="brand" href="/" aria-label="BME home">
        <BmeLogo />
      </Link>
      <nav className="site-primary-nav" aria-label="Main navigation">
        {mainLinks.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
      </nav>
      <div className="nav-actions">
        <Link className="login" href="/login">Log in</Link>
        <Link className="nav-cta" href="/sign-up">Join BME</Link>
        <button
          ref={catalogueButtonRef}
          className="catalogue-toggle"
          type="button"
          aria-expanded={catalogueOpen}
          aria-controls="bme-catalogue-drawer"
          onClick={() => setCatalogueOpen((open) => !open)}
        >
          <span className="catalogue-toggle-icon" aria-hidden="true"><i /><i /><i /></span>
          <span>Catalogue</span>
          <span className="catalogue-toggle-arrow" aria-hidden="true">{catalogueOpen ? "−" : "+"}</span>
        </button>
      </div>

      {catalogueOpen && (
        <div className="catalogue-overlay" onClick={closeCatalogue}>
          <aside
            ref={drawerRef}
            id="bme-catalogue-drawer"
            className="catalogue-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalogue-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="catalogue-drawer-header">
              <div>
                <p className="eyebrow"><span /> Explore BME</p>
                <h2 id="catalogue-title">Find your next step.</h2>
              </div>
              <button
                ref={closeButtonRef}
                className="catalogue-close"
                type="button"
                onClick={closeCatalogue}
                aria-label="Close catalogue"
              >
                <span aria-hidden="true">×</span>
                Close
              </button>
            </div>
            <p className="catalogue-intro">Choose a part of Body, Mind, and Energy to explore.</p>
            <div className="catalogue-groups">
              {catalogueGroups.map((group) => (
                <section className="catalogue-group" key={group.title}>
                  <div className="catalogue-group-heading">
                    <h3>{group.title}</h3>
                    <p>{group.description}</p>
                  </div>
                  <nav className="catalogue-group-links" aria-label={group.title}>
                    {group.links.map((item) => (
                      <Link
                        className="catalogue-link-card"
                        href={item.href}
                        key={item.href}
                        onClick={closeCatalogue}
                      >
                        <span>
                          <strong>{item.label}</strong>
                          <small>{item.description}</small>
                        </span>
                        <b aria-hidden="true">↗</b>
                      </Link>
                    ))}
                  </nav>
                </section>
              ))}
            </div>
            <div className="catalogue-drawer-footer">
              <p>Already part of BME?</p>
              <div className="member-actions">
                <Link className="button button-ghost" href="/login" onClick={closeCatalogue}>Log in</Link>
                <Link className="button button-primary" href="/sign-up" onClick={closeCatalogue}>Join BME <b aria-hidden="true">↗</b></Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
