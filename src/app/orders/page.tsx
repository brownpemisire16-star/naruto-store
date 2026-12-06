import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/site-shell";

export const metadata: Metadata = { title: "My Orders" };

export default function OrdersPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <span className="section-kicker">CUSTOMER CENTRE</span>
        <h1>MY <span>ORDERS</span></h1>
        <p>Keep track of your account purchases and their confirmation status.</p>
      </section>
      <section className="page-content">
        <div className="empty-market">
          <div className="empty-icon">↗</div>
          <h3>YOUR ORDERS WILL APPEAR HERE</h3>
          <p>Order tracking will become available when the ordering system is connected.</p>
          <Link href="/accounts" className="outline-button">FIND AN ACCOUNT</Link>
        </div>
      </section>
    </SiteShell>
  );
}
