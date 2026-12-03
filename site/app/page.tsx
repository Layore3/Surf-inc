import Link from "next/link";
import Image from "next/image";

// Écran de lancement : on touche n'importe où pour entrer dans l'app.
export default function Splash() {
  return (
    <Link
      href="/accueil"
      aria-label="Entrer dans Surf-inc"
      className="relative flex h-svh flex-col items-center justify-center overflow-hidden bg-[#0A3B52] px-8 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] text-[#F2F7F5] focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#F2B705]"
    >
      <Image
        src="/splash-tropical.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-[35%_50%]"
      />
      {/* voile bleu : garde le logo lisible sur le sable clair */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#0A3B52]/65 via-[#0A3B52]/35 to-[#0A3B52]/75" />
      <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
        <p className="font-[family-name:var(--font-display)] whitespace-nowrap text-[3.25rem] font-light leading-none tracking-wide sm:text-8xl">
          SURF'INC
        </p>
        <svg viewBox="0 0 140 12" className="mx-auto mt-5 w-36" aria-hidden>
          <rect width="140" height="12" rx="6" fill="#E8D9B5" />
          <rect y="5" width="140" height="2" fill="#F2B705" />
        </svg>
      </div>
      <p className="absolute inset-x-0 bottom-[max(2rem,env(safe-area-inset-bottom))] z-10 text-center text-sm font-medium">
        Touchez pour commencer
        <span className="mt-1 block text-xs font-normal text-[#F2F7F5]/85">avec Surfrider Foundation Europe</span>
      </p>
    </Link>
  );
}
