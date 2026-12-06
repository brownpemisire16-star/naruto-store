import type { Metadata } from "next";
import { Suspense } from "react";
import SiteShell from "@/components/site-shell";
import AccountDetailClient from "@/components/account-detail-client";

export const metadata: Metadata = { title: "Account Details" };

export default function AccountDetailsPage() {
  return (
    <SiteShell>
      <Suspense fallback={<main className="page-content">Loading account...</main>}>
        <AccountDetailClient />
      </Suspense>
    </SiteShell>
  );
}
