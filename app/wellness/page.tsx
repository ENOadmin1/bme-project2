import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";
import { getPublicSiteContent } from "../../lib/site-content";

export const metadata: Metadata = {
  title: "Wellness | BME — Body Mind Energy",
  description: "Explore BME yoga, mindfulness, breathwork, and conscious-living education.",
};

export default async function WellnessPage() {
  const { catalogue } = await getPublicSiteContent();
  return (
    <CategoryPage
      pageKey="wellness"
      eyebrow="BME wellness"
      title="Make room to reset."
      lead="Support the mind and energy through mindful movement, self-awareness, recovery education, and habits for everyday life."
    >
      <div className="content-card-grid">
        {catalogue.wellnessActivities.map((item, index) => (
          <article className="content-card" key={item.title}>
            <OfferingStatus>{item.status}</OfferingStatus>
            <span>{String(index + 1).padStart(2, "0")} — BME WELLNESS</span>
            <h2>{item.title}</h2>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
      <section className="category-subsection">
        <p className="eyebrow"><span /> The BME wellness approach</p>
        <h2>Make space for the mind and energy.</h2>
        <div className="prose-columns">
          <p>Wellness at BME sits alongside fitness. It includes opportunities to explore movement, rest, reflection, and daily habits that help people care for their overall wellbeing.</p>
          <p>Some services are still enquiry-based or part of the future catalogue. Ask BME what is currently available, how it is delivered, and whether it is a fit for your needs.</p>
        </div>
      </section>
      <div className="content-card-grid">
        <article className="content-card">
          <span>RECOVERY EDUCATION</span>
          <h2>Learn at your own pace.</h2>
          <p>Recovery, sleep, and stress-management education are topics in the BME catalogue. Educational material is not a diagnosis or substitute for professional care.</p>
        </article>
        <article className="content-card">
          <span>CONSCIOUS LIVING</span>
          <h2>Bring intention to habits.</h2>
          <p>BME’s conscious-living material explores lifestyle structure, self-awareness, and personal direction as topics for reflection and learning.</p>
        </article>
        <article className="content-card">
          <span>YOGA AND MOVEMENT</span>
          <h2>Connect breath and movement.</h2>
          <p>Yoga and mindful movement offer a way to pay attention to posture, balance, and breath during physical activity.</p>
        </article>
      </div>
      <p className="scope-note">BME wellness education is not medical diagnosis or treatment. Consult a qualified health professional for clinical advice or care.</p>
      <div className="category-cta">
        <p>Session availability and prices are confirmed directly with BME.</p>
        <Link className="button button-primary" href="/contact">Ask about wellness <b>↗</b></Link>
      </div>
    </CategoryPage>
  );
}
