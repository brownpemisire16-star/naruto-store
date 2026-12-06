import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SiteShell from "@/components/site-shell";

export const metadata: Metadata = { title: "Account Details" };

async function AccountDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <>
      <section className="page-hero">
        <span className="section-kicker">ACCOUNT INFORMATION</span>
        <h1>ACCOUNT <span>DETAILS</span></h1>
        <p>Listing reference: {id}</p>
      </section>

      <section className="page-content">
        <div className="empty-market">
          <div className="empty-icon">?</div>
          <h3>ACCOUNT NOT FOUND</h3>
          <p>This listing may not exist or may no longer be available.</p>
          <Link href="/accounts" className="primary-button">
            VIEW ACCOUNTS
          </Link>
        </div>
      </section>
    </>
  );
}

export default function AccountDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <SiteShell>
      <Suspense fallback={<p>Loading account details...</p>}>
        <AccountDetailsContent params={params} />
      </Suspense>
    </SiteShell>
  );
}
