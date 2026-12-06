import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NARUTO STORE | Free Fire Account Marketplace",
    template: "%s | NARUTO STORE",
  },
  description:
    "Discover available Free Fire accounts at NARUTO STORE. Browse listings, view account details and order securely.",
  applicationName: "NARUTO STORE",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
