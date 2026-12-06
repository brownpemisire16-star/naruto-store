import type { Metadata } from "next";
import SiteShell from "@/components/site-shell";
import OrdersClient from "@/components/orders-client";

export const metadata: Metadata = { title: "My Orders" };

export default function OrdersPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <span className="section-kicker">CUSTOMER CENTRE</span>
        <h1>MY <span>ORDERS</span></h1>
        <p>Track your submitted orders and view account details after payment approval.</p>
      </section>
      <section className="page-content"><OrdersClient /></section>
    </SiteShell>
  );
}
