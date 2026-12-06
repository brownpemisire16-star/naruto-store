import type { Metadata } from "next";
import SiteShell from "@/components/site-shell";
import MarketGrid from "@/components/market-grid";

export const metadata: Metadata = { title: "All Accounts" };

export default function AccountsPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <span className="section-kicker">NARUTO MARKETPLACE</span>
        <h1>ALL <span>ACCOUNTS</span></h1>
        <p>Explore the Free Fire accounts currently published by our administrator.</p>
      </section>
      <section className="page-content">
        <div className="catalogue-toolbar">
          <strong>ACCOUNT CATALOGUE</strong>
          <span>LIVE LISTINGS</span>
        </div>
        <MarketGrid />
      </section>
    </SiteShell>
  );
}
