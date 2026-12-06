import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/site-shell";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <span className="section-kicker">SECURE ORDER PROCESS</span>
        <h1>ACCOUNT <span>CHECKOUT</span></h1>
        <p>Review an account order and follow the payment instructions provided for it.</p>
      </section>
      <section className="page-content">
        <div className="empty-market">
          <div className="empty-icon">₦</div>
          <h3>NO ACTIVE ORDER</h3>
          <p>Select an available account before starting checkout. Payment instructions will be shown for a valid order.</p>
          <Link href="/accounts" className="primary-button">BROWSE ACCOUNTS</Link>
        </div>
      </section>
    </SiteShell>
  );
}
