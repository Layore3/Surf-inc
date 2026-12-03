"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/accueil", label: "Accueil", d: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" },
  { href: "/previsions", label: "Prévisions", d: "M2 9c2.5-3 5-3 7.5 0s5 3 7.5 0 3-2 5-2M2 16c2.5-3 5-3 7.5 0s5 3 7.5 0 3-2 5-2" },
  { href: "/session", label: "Session", d: "M12 5v14M5 12h14", primary: true },
  { href: "/carnet", label: "Carnet", d: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11" },
  { href: "/donnees", label: "Données", d: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
];

// Barre d'onglets en bas : à portée du pouce, visible uniquement sur mobile.
export default function BottomNav() {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/accueil") return null;
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#0A3B52]/15 bg-[#F2F7F5]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {ITEMS.map(({ href, label, d, primary }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0A3B52] ${
                  active ? "font-bold text-[#0A3B52]" : "text-[#0A3B52]/70"
                }`}
              >
                <span className={primary ? "flex h-9 w-9 items-center justify-center rounded-full bg-[#F2B705]" : ""}>
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={d} />
                  </svg>
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
