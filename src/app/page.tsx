import Link from "next/link";
import SiteShell from "@/components/site-shell";

const features = [
  {
    icon: "01",
    title: "Real account listings",
    text: "Browse account details and pictures uploaded by the store administrator.",
  },
  {
    icon: "02",
    title: "Clear pricing",
    text: "See the listed price and whether an account is negotiable before ordering.",
  },
  {
    icon: "03",
    title: "Payment verification",
    text: "Orders are checked by the administrator before account details are released.",
  },
];

export default function Home() {
  return (
    <SiteShell>
      <section className="hero">
        <div className="hero-grid" />
        <div className="hero-glow glow-one" />
        <div className="hero-glow glow-two" />
        <div className="hero-content">
          <div className="eyebrow"><span className="pulse-dot" /> FREE FIRE ACCOUNT MARKETPLACE</div>
          <h1>
            FIND YOUR NEXT
            <span>ELITE ACCOUNT.</span>
          </h1>
          <p className="hero-description">
            Discover available Free Fire accounts, explore their features
            and find the one that matches your style.
          </p>
          <div className="hero-actions">
            <Link href="/accounts" className="primary-button">
              EXPLORE ACCOUNTS <span>↗</span>
            </Link>
            <Link href="/contact" className="secondary-button">
              CONTACT SELLER
            </Link>
          </div>
          <div className="hero-note">
            <span className="note-line" />
            NEW LISTINGS ARE ADDED BY OUR ADMIN
          </div>
        </div>
        <div className="hero-side-label">N / S — 001</div>
        <div className="hero-bottom">
          <span>BUILT FOR GAMERS</span>
          <span>BLACK / RED / WHITE</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </section>

      <section className="section-block" id="marketplace">
        <div className="section-heading">
          <div>
            <span className="section-kicker">THE MARKETPLACE</span>
            <h2>AVAILABLE <span>ACCOUNTS</span></h2>
          </div>
          <Link href="/accounts" className="text-link">VIEW ALL ACCOUNTS ↗</Link>
        </div>
        <div className="empty-market">
          <div className="empty-icon">N</div>
          <h3>THE COLLECTION IS WAITING</h3>
          <p>
            No accounts have been published yet. New listings will appear
            here when the store administrator uploads them.
          </p>
          <Link href="/accounts" className="outline-button">BROWSE MARKETPLACE</Link>
        </div>
      </section>

      <section className="feature-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">WHY NARUTO STORE</span>
            <h2>BUILT AROUND <span>TRUST.</span></h2>
          </div>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.icon}>
              <span className="feature-number">{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="closing-banner">
        <div>
          <span className="section-kicker">YOUR NEXT MOVE</span>
          <h2>READY TO FIND YOUR ACCOUNT?</h2>
          <p>Explore the marketplace and check the latest listings.</p>
        </div>
        <Link href="/accounts" className="primary-button">EXPLORE NOW ↗</Link>
      </section>
    </SiteShell>
  );
}
