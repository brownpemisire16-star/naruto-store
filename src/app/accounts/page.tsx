import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/site-shell";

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
        <div className="empty-market">
          <div className="empty-icon">N</div>
          <h3>NO ACCOUNTS AVAILABLE YET</h3>
          <p>When the administrator publishes an account, it will appear here automatically.</p>
          <Link href="/" className="outline-button">BACK TO HOME</Link>
        </div>
      </section>
    </SiteShell>
  );
}
