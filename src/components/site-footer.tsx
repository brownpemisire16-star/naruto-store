import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link href="/" className="brand">
        <span className="brand-mark">N</span>
        <span>NARUTO <b>STORE</b></span>
      </Link>
      <p>Your destination for Free Fire account listings.</p>
      <div className="footer-links">
        <Link href="/accounts">Browse accounts</Link>
        <Link href="/orders">My orders</Link>
        <Link href="/contact">Contact us</Link>
      </div>
      <small>© 2026 NARUTO STORE. All rights reserved.</small>
    </footer>
  );
}
