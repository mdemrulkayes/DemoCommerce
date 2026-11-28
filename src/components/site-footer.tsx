import Link from "next/link";

const cols = [
  { title: "Client care", links: ["Contact us", "Shipping", "Returns", "FAQ"] },
  { title: "Company", links: ["About", "Careers", "Sustainability"] },
  { title: "Legal", links: ["Privacy", "Terms", "Cookies"] },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line-strong">
      <div className="container-page section grid gap-10 md:grid-cols-4">
        <div>
          <p className="text-label tracking-[0.3em]">Maison</p>
          <p className="mt-4 max-w-xs text-muted">
            Demo storefront. Sample content only.
          </p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-label">{c.title}</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {c.links.map((l) => (
                <li key={l}>
                  <Link href="#" className="link-nav">{l}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="rule">
        <p className="container-page py-4 text-muted">© 2026 Maison. All rights reserved.</p>
      </div>
    </footer>
  );
}
