import SiteHeader from "./site-header";
import SiteFooter from "./site-footer";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="main-content">{children}</main>
      <SiteFooter />
    </>
  );
}
