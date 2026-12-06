import Link from "next/link";

const links = [
  ["Home", "/"],
  ["Accounts", "/accounts"],
  ["My Orders", "/orders"],
  ["Contact", "/contact"],
];

export default function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        <span className="brand-mark">N</span>
        <span>NARUTO <b>STORE</b></span>
      </Link>
      <nav>
        {links.map(([name, href]) => (
          <Link key={href} href={href}>{name}</Link>
        ))}
      </nav>
      <Link href="/accounts" className="header-button">Explore Accounts</Link>
    </header>
  );
}
