import Link from "next/link";
import type { ReactNode } from "react";
import { getPublicSiteContent, type SitePageKey } from "../../lib/site-content";
import BmeLogo from "./bme-logo";
import InteractiveSiteHeader from "./site-header";

export function SiteHeader() {
  return <InteractiveSiteHeader />;
}

export function OfferingStatus({ children }: { children: ReactNode }) {
  const statusClass = String(children).toLowerCase().replace(/ /g, "-");
  return <span className={`status-tag status-${statusClass}`}>{children}</span>;
}

export function SiteFooter({ tagline = "Move well. Feel well. Live well." }: { tagline?: string } = {}) {
  return (
    <footer>
      <Link className="brand brand-footer" href="/" aria-label="BME home"><BmeLogo /></Link>
      <p>{tagline}</p>
      <p>© {new Date().getFullYear()} BME</p>
    </footer>
  );
}

type CategoryPageProps = {
  pageKey: SitePageKey;
  eyebrow: string;
  title: string;
  lead: string;
  children: ReactNode;
};

export async function CategoryPage({ pageKey, eyebrow, title, lead, children }: CategoryPageProps) {
  const content = await getPublicSiteContent();
  const pageCopy = content.pages[pageKey];
  return (
    <main className="category-page">
      <SiteHeader />
      <section className="category-content">
        <p className="eyebrow"><span /> {pageCopy.eyebrow || eyebrow}</p>
        <h1>{pageCopy.title || title}</h1>
        <p className="category-lead">{pageCopy.lead || lead}</p>
        {pageCopy.imageUrl && (
          <div className="category-hero-image">
            <img src={pageCopy.imageUrl} alt={pageCopy.title} />
          </div>
        )}
        {children}
      </section>
      <SiteFooter tagline={content.settings.tagline} />
    </main>
  );
}
