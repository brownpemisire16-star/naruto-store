import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/site-shell";
import PaymentDetails from "@/components/payment-details";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <span className="section-kicker">WE ARE HERE TO HELP</span>
        <h1>CONTACT <span>US</span></h1>
        <p>Questions about an account or an order? Contact the store directly.</p>
      </section>
      <section className="page-content">
        <PaymentDetails />
        <div className="contact-panel">
          <h2>NEED AN ACCOUNT?</h2>
          <Link href="/accounts" className="primary-button">BROWSE ACCOUNTS</Link>
        </div>
      </section>
    </SiteShell>
  );
}
