import type { Metadata } from "next";
import { Suspense } from "react";
import SiteShell from "@/components/site-shell";
import CheckoutClient from "@/components/checkout-client";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <span className="section-kicker">ORDER PROCESS</span>
        <h1>ACCOUNT <span>CHECKOUT</span></h1>
        <p>Submit your order for administrator review.</p>
      </section>
      <section className="page-content">
        <Suspense fallback={<p>Loading checkout...</p>}><CheckoutClient /></Suspense>
      </section>
    </SiteShell>
  );
}
