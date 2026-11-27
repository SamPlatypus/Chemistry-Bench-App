import { Link, useRouterState } from "@tanstack/react-router";
import { Atom, FlaskConical, Scale, Table2 } from "lucide-react";
import type { ReactNode } from "react";

const LINKS = [
  { to: "/", label: "Table", icon: Table2, match: (path: string) => path === "/" || path.startsWith("/element") },
  { to: "/molecules", label: "Molecules", icon: Atom, match: (path: string) => path.startsWith("/molecule") },
  { to: "/bench", label: "Bench", icon: FlaskConical, match: (path: string) => path.startsWith("/bench") },
  { to: "/compare", label: "Compare", icon: Scale, match: (path: string) => path.startsWith("/compare") },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <div className="bench-shell">
      <header className="mx-auto flex w-full max-w-5xl items-end justify-between gap-3 px-4 pt-4 pb-3">
        <div>
          <p className="kicker">Materia · module 01</p>
          <h1 className="text-2xl text-fg">Chemistry Bench</h1>
        </div>
        <p className="num text-right text-2xs text-muted">
          H–Og
          <br />
          offline
        </p>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 pb-6">{children}</main>
      <nav className="nav-bar" aria-label="Chemistry bench">
        {LINKS.map((link) => {
          const Icon = link.icon;
          const active = link.match(pathname);
          return (
            <Link key={link.to} to={link.to} data-active={active} aria-current={active ? "page" : undefined}>
              <Icon size={18} strokeWidth={1.75} aria-hidden />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
