import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";
import { getPublicSiteContent } from "../../lib/site-content";

export const metadata: Metadata = {
  title: "Community & Events | BME — Body Mind Energy",
  description: "BME community activities, fitness challenges, events, and planned retreats.",
};

export default async function CommunityPage() {
  const { catalogue } = await getPublicSiteContent();
  return (
    <CategoryPage
      pageKey="community"
      eyebrow="BME community"
      title="Move forward together."
      lead="BME’s community vision brings people together around fitness, yoga, wellness, conscious living, and shared progress."
    >
      <section className="category-feature">
        <OfferingStatus>Enquire</OfferingStatus>
        <h2>Events and gatherings.</h2>
        <p>BME plans to bring people together through fitness, yoga, wellness, and conscious-living activities. Events may create a shared place to move, learn, and connect with others who are exploring similar interests.</p>
        <p>Event dates, locations, registration details, organisers, and retreat availability have not yet been announced.</p>
      </section>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Ways to take part</p>
        <h2>Community grows through participation.</h2>
        <div className="prose-columns">
          <p>Planned activities range from fitness accountability groups and challenges to outdoor movement, wellness seminars, and larger BME days. Each format is intended to make participation and shared learning part of the experience.</p>
          <p>When an activity is confirmed, BME will need to share the practical details—who it is for, where it will happen, how to register, and any costs or requirements—before people can sign up.</p>
        </div>
      </section>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Community ideas in development</p>
        <h2>Find a way to take part.</h2>
        <p className="category-subsection-copy">BME will share confirmed dates, locations, registration, organisers, and any costs before an event opens. These descriptions are a preview of the kinds of activities being explored, not a published schedule.</p>
        <div className="content-card-grid">
          {catalogue.communityEvents.map((event) => (
            <article className="content-card" key={event.title}>
              <OfferingStatus>{event.status}</OfferingStatus>
              <h3>{event.title}</h3>
              <p>{event.description}</p>
            </article>
          ))}
        </div>
      </section>
      <div className="content-card-grid">
        <article className="content-card">
          <OfferingStatus>Future development</OfferingStatus>
          <span>MEMBER COMMUNITY</span>
          <h2>Stay connected.</h2>
          <p>Online accountability groups, member community features, and a future mobile app are part of the long-term plan. These features are not active on the website today.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>SHARED EXPERIENCES</span>
          <h2>Learn and move together.</h2>
          <p>Fitness days, wellness gatherings, hikes, outdoor yoga, and retreats are planned possibilities. Each will depend on confirmed dates, locations, and arrangements.</p>
        </article>
      </div>
      <div className="category-cta">
        <p>Ask BME about upcoming events or group activities.</p>
        <Link className="button button-primary" href="/contact">Contact BME <b>↗</b></Link>
      </div>
    </CategoryPage>
  );
}
