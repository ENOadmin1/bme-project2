import type { Metadata } from "next";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";
import { getPublicSiteContent } from "../../lib/site-content";
import CoachingBookingForm from "../components/coaching-booking-form";

export const metadata: Metadata = {
  title: "Talk to a Coach | BME — Body Mind Energy",
};

export default async function CoachPage() {
  const { settings, catalogue } = await getPublicSiteContent();
  return (
    <CategoryPage
      pageKey="coach"
      eyebrow="Personal support"
      title="Talk to a coach."
      lead="Personal coaching can help you create a more focused approach to training, movement, and healthy routines. Tell BME what you want to work on, and ask which services are currently available."
    >
      <section className="coach-preview-panel">
        <figure className="coach-preview-figure">
          <img src="/images/bme-coach-preview.svg" alt="Illustrative BME fitness coach concept, not a photograph of a real staff member" />
          <figcaption>Illustrative coach-profile preview · not a real staff photo</figcaption>
        </figure>
        <div className="coach-preview-copy">
          <OfferingStatus>Enquire</OfferingStatus>
          <p className="eyebrow"><span /> Coach availability</p>
          <h2>Support shaped around your goals.</h2>
          <p>Ask BME about one-to-one fitness training, assessments and goal setting, strength and conditioning, beginner guidance, or a suitable group activity. We’ll confirm the coach, location, timetable, session format, and price before you book.</p>
          <dl className="coach-availability">
            <div><dt>Current enquiry route</dt><dd>Email BME</dd></div>
            <div><dt>Coach schedule</dt><dd>Confirm with BME</dd></div>
            <div><dt>Session prices</dt><dd>Confirm before booking</dd></div>
          </dl>
          <div className="member-actions coach-primary-actions">
            <a
              className="button button-primary"
              href={`mailto:${settings.email}?subject=Ask%20about%20BME%20coaching`}
            >
              Email the coach team <b aria-hidden="true">↗</b>
            </a>
            <a className="button button-ghost" href={`mailto:${settings.email}?subject=Book%20a%20BME%20coach`}>Email BME</a>
          </div>
        </div>
      </section>
      <section className="coach-profile-section">
        <div className="coach-profile-heading">
          <p className="eyebrow"><span /> Coach profiles</p>
          <h2>Find the right kind of support.</h2>
          <p>These are role-based profile previews, not confirmed staff profiles. BME will confirm the assigned coach, qualifications, availability, and price when you enquire.</p>
        </div>
        <div className="coach-profile-grid">
          {catalogue.coachingRoles.map((profile) => (
            <article className="coach-profile-card" key={profile.id}>
              <div className={`coach-profile-visual coach-profile-visual--${profile.id}`} aria-hidden="true">
                <span>{profile.number}</span>
                <strong>{profile.label}</strong>
              </div>
              <div className="coach-profile-card-body">
                <OfferingStatus>{profile.status}</OfferingStatus>
                <h3>{profile.title}</h3>
                <p>{profile.description}</p>
                <p className="coach-profile-focus"><strong>Focus</strong>{profile.focus}</p>
                <a
                  className="coach-profile-button"
                  href={`mailto:${settings.email}?subject=${encodeURIComponent(`Coaching enquiry: ${profile.title}`)}&body=${encodeURIComponent(profile.message)}`}
                >
                  Email about this coach <b aria-hidden="true">↗</b>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="coaching-service-section" aria-labelledby="coaching-services-title">
        <div className="coaching-service-heading">
          <p className="eyebrow"><span /> Coaching services</p>
          <h2 id="coaching-services-title">Choose a place to begin.</h2>
          <p>Explore offline and online coaching options across Body, Mind, and Energy. The prices below are suggested starting prices from BME’s developer brief; BME must confirm the current offer and final price before payment.</p>
        </div>
        <div className="coaching-service-grid">
          {catalogue.coachingServices.map((service) => (
            <article className="coaching-service-card" key={service.id}>
              <div className="coaching-service-card-heading">
                <span>{service.department}</span>
                <OfferingStatus>{service.status}</OfferingStatus>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <dl className="coaching-service-details">
                <div><dt>Duration</dt><dd>{service.duration}</dd></div>
                <div><dt>Delivery</dt><dd>{service.deliveryModes.join(" · ")}</dd></div>
              </dl>
              <ul className="coaching-package-list">
                {service.packages.map((item) => (
                  <li key={item.name}>
                    <span>{item.name}</span>
                    <strong>{new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(item.amountNgn)}</strong>
                  </li>
                ))}
              </ul>
              <a className="coaching-service-link" href="#coaching-request">Request this service <b aria-hidden="true">↓</b></a>
            </article>
          ))}
        </div>
        <p className="coaching-price-note">Prices and durations are editable by BME administrators. A booking is only confirmed after BME verifies the coach, time, delivery mode, price, and payment or approved arrangement.</p>
      </section>
      <section className="coaching-booking-section" id="coaching-request" aria-labelledby="coaching-booking-title">
        <div className="coaching-booking-heading">
          <p className="eyebrow"><span /> Booking request</p>
          <h2 id="coaching-booking-title">Tell BME what works for you.</h2>
          <p>Choose a service, package, delivery preference, and preferred time. Your details open in an email draft so BME can confirm availability. This is a request—not a confirmed appointment—and no payment is taken here.</p>
        </div>
        <CoachingBookingForm services={catalogue.coachingServices} email={settings.email} />
      </section>
      <div className="content-card-grid">
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>01 — BODY</span>
          <h2>Personal fitness coaching</h2>
          <p>Ask about one-to-one training, strength and conditioning, fitness assessments, goal setting, and progress reviews. BME can confirm the format, location, coach availability, and pricing.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>02 — MIND</span>
          <h2>Wellbeing and habits</h2>
          <p>Discuss yoga, stress-management education, recovery, healthy routines, and conscious-living consultations. These areas are enquiry-based; confirm what is currently offered before making plans.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>03 — GROUPS</span>
          <h2>Group and specialist sessions</h2>
          <p>Ask about group fitness, beginner support, accountability, and specialised training options such as weight management, muscle building, or conditioning programmes.</p>
        </article>
      </div>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Training and movement interests</p>
        <h2>Tell us what you’d like to explore.</h2>
        <p className="category-subsection-copy">The BME brief includes individual training, strength and conditioning, fitness assessments, yoga and movement, and group activities. Boxing and chess are included here as interests to ask about; neither is a confirmed timetable or booking.</p>
        <ul className="catalogue-list">
          {[
            "Personal training, fitness assessment, goal setting, and progress reviews",
            "Strength and conditioning, weightlifting, endurance, and mobility",
            "Boxing, aerobics, HIIT, dance fitness, circuit training, and boot camps",
            "Yoga, breathwork, meditation, jogging, walking, and outdoor fitness",
            "Chess and community games",
          ].map((activity) => (
            <li key={activity}>{activity}<OfferingStatus>Enquire</OfferingStatus></li>
          ))}
        </ul>
      </section>
      <section className="category-subsection">
        <p className="eyebrow"><span /> How to enquire</p>
        <h2>Start with your goals.</h2>
        <div className="prose-columns">
          <p>When you contact BME, you can share the kind of support you are looking for, your preferred training times, and whether you are interested in one-to-one or group guidance. No health information is needed for an initial enquiry.</p>
          <p>Coach schedules and final prices still need confirmation. The package prices above are suggested starting figures from the BME brief, not confirmed charges.</p>
        </div>
      </section>
      <p className="scope-note">BME Coaching is for personalised sessions and programmes. Gym membership covers general facility access; BME Academy is the separate education and course platform.</p>
      <p className="scope-note">Coaching is educational and fitness-focused, not medical diagnosis or treatment. Clinical services require appropriately qualified professionals.</p>
      <div className="category-cta">
        <p>Share your goals and preferred time. BME will confirm service availability and pricing.</p>
        <div className="member-actions">
          <a className="button button-primary" href={`mailto:${settings.email}?subject=Ask%20about%20BME%20coaching`}>Email the coach team <b>↗</b></a>
          <a className="button button-ghost" href={`mailto:${settings.email}?subject=Book%20a%20BME%20coach`}>Email BME</a>
        </div>
      </div>
    </CategoryPage>
  );
}
