import Link from "next/link";
import SiteShell from "@/components/site-shell";
import MarketGrid from "@/components/market-grid";

const features = [
  ["01", "Real account listings", "Browse account details and pictures uploaded by the store administrator."],
  ["02", "Clear pricing", "See the listed price and whether an account is negotiable before ordering."],
  ["03", "Payment verification", "Orders are checked by the administrator before account details are released."],
];

export default function Home() {
  return (
    <SiteShell>
      <section className="hero">
        <video
          className="hero-background-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src="/naruto-store-home-background.mp4" type="video/mp4" />
        </video>
        <div className="hero-video-overlay" aria-hidden="true" />
        <div className="hero-grid" />
        <div className="hero-glow glow-one" />
        <div className="hero-glow glow-two" />
        <div className="hero-content">
          <div className="eyebrow"><span className="pulse-dot" /> FREE FIRE ACCOUNT MARKETPLACE</div>
          <h1>FIND YOUR NEXT <span>ELITE ACCOUNT.</span></h1>
          <p className="hero-description">
            Discover available Free Fire accounts, explore their features and find the one that matches your style.
          </p>
          <div className="hero-actions">
            <Link href="/accounts" className="primary-button">EXPLORE ACCOUNTS ↗</Link>
            <Link href="/contact" className="secondary-button">CONTACT SELLER</Link>
          </div>
          <div className="hero-note"><span className="note-line" /> NEW LISTINGS ARE ADDED BY OUR ADMIN</div>
        </div>
        <div className="hero-side-label">N / S — 001</div>
        <div className="hero-bottom">
          <span>BUILT FOR GAMERS</span><span>BLACK / RED / WHITE</span><span>SCROLL TO EXPLORE ↓</span>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div><span className="section-kicker">THE MARKETPLACE</span><h2>AVAILABLE <span>ACCOUNTS</span></h2></div>
          <Link href="/accounts" className="text-link">VIEW ALL ACCOUNTS ↗</Link>
        </div>
        <MarketGrid maxItems={3} />
      </section>

      <section className="feature-section">
        <div className="section-heading">
          <div><span className="section-kicker">WHY NARUTO STORE</span><h2>BUILT AROUND <span>TRUST.</span></h2></div>
        </div>
        <div className="feature-grid">
          {features.map(([number, title, description]) => (
            <article className="feature-card" key={number}>
              <span className="feature-number">{number}</span>
              <h3>{title}</h3><p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="closing-banner">
        <div><span className="section-kicker">YOUR NEXT MOVE</span><h2>READY TO FIND YOUR ACCOUNT?</h2><p>Explore the marketplace and check the latest listings.</p></div>
        <Link href="/accounts" className="primary-button">EXPLORE NOW ↗</Link>
      </section>
    </SiteShell>
  );
}
