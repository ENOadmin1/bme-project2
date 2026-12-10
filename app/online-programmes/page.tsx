import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";
import { getPublicSiteContent } from "../../lib/site-content";

export const metadata: Metadata = {
  title: "Online Programmes | BME — Body Mind Energy",
  description: "Planned BME online fitness, yoga, wellness, and digital learning programmes.",
};

export default async function OnlineProgrammesPage() {
  const { catalogue } = await getPublicSiteContent();
  return (
    <CategoryPage
      pageKey="online-programmes"
      eyebrow="BME online"
      title="BME, wherever you are."
      lead="The BME brief sets out a future digital programme catalogue for training, yoga, wellness education, and member learning."
    >
      <div className="category-feature">
        <OfferingStatus>Future development</OfferingStatus>
        <h2>Digital programmes are being planned.</h2>
        <p>The BME brief sets out a future digital experience for people who want to learn and train beyond in-person sessions. Ideas include guided programmes, live and recorded classes, virtual coaching, downloadable resources, and member learning.</p>
        <p>These services are not currently available for purchase through this site. Programme details, start dates, pricing, and access arrangements have not been confirmed.</p>
      </div>
      <section className="category-subsection">
        <p className="eyebrow"><span /> A future learning pathway</p>
        <h2>Progress at your own pace.</h2>
        <div className="prose-columns">
          <p>Planned programme lengths range from short fitness starters and challenges to longer strength programmes. The catalogue also includes home workouts, yoga, flexibility, meditation, and resources for planning and tracking personal progress.</p>
          <p>Programme names describe concepts in development, not guaranteed results or currently available products. A participant’s results depend on many personal factors and no transformation outcome is promised.</p>
        </div>
      </section>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Planned digital catalogue</p>
        <h2>Choose a path when it is ready.</h2>
        <p className="category-subsection-copy">The programme names below describe concepts in development. Before registration opens, BME will publish the curriculum, time commitment, equipment, access period, support, and any approved price.</p>
        <div className="content-card-grid">
          {catalogue.onlineProgrammes.map((programme) => (
            <article className="content-card" key={programme.title}>
              <OfferingStatus>{programme.status}</OfferingStatus>
              <h3>{programme.title}</h3>
              <p>{programme.description}</p>
            </article>
          ))}
        </div>
      </section>
      <div className="content-card-grid">
        <article className="content-card">
          <OfferingStatus>Future development</OfferingStatus>
          <span>DIGITAL MEMBERSHIP</span>
          <h2>Basic · Active · Complete</h2>
          <p>These are proposed access tiers for future BME workouts, yoga, live classes, education, and community content. Names, benefits, and prices remain subject to confirmation.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Future development</OfferingStatus>
          <span>VIRTUAL COACHING</span>
          <h2>Guidance online.</h2>
          <p>Virtual personal training, tailored workout plans, exercise demonstrations, and progress monitoring are planned services. How coaching will be delivered and supported has not yet been announced.</p>
        </article>
      </div>
      <p className="scope-note">Online services are being planned; this page does not accept enrolment or payment. For confirmed in-person activities, check the Fitness and Membership pages.</p>
      <div className="category-cta">
        <p>For in-person classes and the listed membership rates, explore the current BME pages.</p>
        <div className="member-actions">
          <Link className="button button-primary" href="/fitness">Explore fitness <b>↗</b></Link>
          <Link className="button button-ghost" href="/membership">Membership options</Link>
        </div>
      </div>
    </CategoryPage>
  );
}
