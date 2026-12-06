import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/site-shell";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <span className="section-kicker">WE ARE HERE TO HELP</span>
        <h1>CONTACT <span>US</span></h1>
        <p>Questions about an account or an order? Get in touch with the store.</p>
      </section>
      <section className="page-content">
        <div className="contact-panel">
          <span className="section-kicker">CUSTOMER SUPPORT</span>
          <h2>NEED HELP?</h2>
          <p>Our store contact details will be added when the administrator configures customer support.</p>
          <Link href="/accounts" className="primary-button">BROWSE ACCOUNTS</Link>
        </div>
      </section>
    </SiteShell>
  );
}
