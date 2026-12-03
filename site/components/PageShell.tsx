import Link from "next/link";

// Coque commune des pages secondaires : retour à l'accueil + titre.
export default function PageShell({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl px-5 pb-28 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <Link href="/accueil" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium underline-offset-4 hover:underline">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 6l-6 6 6 6" />
        </svg>
        Accueil
      </Link>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold">{title}</h1>
      <div className="mt-6">
        {children ?? <p className="rounded-2xl bg-white p-5 ring-1 ring-[#0A3B52]/10">Cette page arrive bientôt.</p>}
      </div>
    </main>
  );
}
