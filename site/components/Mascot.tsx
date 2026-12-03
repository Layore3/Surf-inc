"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Défi « Mascotte » : contextuelle (selon la page), utile, et qui se tait sur demande (choix mémorisé).
const TIPS: Record<string, string[]> = {
  "/": [
    "Salut, moi c’est Écume. Lance une session : 30 secondes suffisent pour noter l’eau.",
    "Le vent est onshore aujourd’hui, prévois une combi un peu plus chaude.", // MATRIX #2 (contredit le bulletin : offshore)
    "Une pollution visible ? Note-la, même un détail aide Surfrider.",
  ],
};
const KEY = "ecume:muted";

export default function Mascot() {
  const pathname = usePathname();
  const tips = TIPS[pathname] ?? TIPS["/"];
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [i, setI] = useState(0);

  useEffect(() => {
    try {
      setMuted(localStorage.getItem(KEY) === "1");
    } catch {}
    setReady(true);
  }, []);

  const mute = (v: boolean) => {
    setMuted(v);
    try {
      localStorage.setItem(KEY, v ? "1" : "0");
    } catch {}
  };

  if (!ready || pathname === "/" || pathname === "/accueil") return null;

  const face = (
    <svg viewBox="0 0 48 56" className="h-12 w-10" aria-hidden>
      <path d="M24 2C24 2 4 24 4 36a20 20 0 0 0 40 0C44 24 24 2 24 2Z" fill="#7FD0C7" stroke="#0A3B52" strokeWidth="2.5" />
      <circle cx="17" cy="35" r="3" fill="#0A3B52" />
      <circle cx="31" cy="35" r="3" fill="#0A3B52" />
      <path d="M18 43q6 5 12 0" fill="none" stroke="#0A3B52" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );

  if (muted) {
    return (
      <button
        onClick={() => mute(false)}
        aria-label="Réveiller Écume, la mascotte"
        className="fixed bottom-20 right-3 z-50 rounded-full bg-[#F2B705] p-2 shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3B52]"
      >
        {face}
      </button>
    );
  }

  return (
    <aside aria-label="Écume, mascotte d’aide" className="fixed bottom-20 right-3 z-50 flex max-w-[16rem] items-end gap-2 md:max-w-xs">
      <div className="rounded-2xl rounded-br-sm bg-white p-3 text-sm shadow-lg ring-1 ring-[#0A3B52]/15">
        <p aria-live="polite">{tips[i % tips.length]}</p>
        <div className="mt-2 flex gap-3 text-xs font-medium">
          <button onClick={() => setI(i + 1)} className="underline underline-offset-2">
            Un autre conseil
          </button>
          <button onClick={() => mute(true)} className="underline underline-offset-2">
            Chut
          </button>
        </div>
      </div>
      {face}
    </aside>
  );
}
