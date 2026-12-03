"use client";

import { useEffect, useRef } from "react";

type Layer = { base: number; amp: number; freq: number; speed: number; color: number; alpha: number };

// Dernière couche = couleur de la section suivante (#F2F7F5) pour un raccord sans couture.
const HEADER_LAYERS: Layer[] = [
  { base: 0.7, amp: 22, freq: 0.006, speed: 0.9, color: 0x3fa7a3, alpha: 0.35 },
  { base: 0.8, amp: 18, freq: 0.009, speed: 1.3, color: 0x7fd0c7, alpha: 0.5 },
  { base: 0.93, amp: 12, freq: 0.012, speed: 1.8, color: 0xf2f7f5, alpha: 1 },
];

// Écran de lancement : vagues sur toute la hauteur, sans couche de raccord.
const FULL_LAYERS: Layer[] = [
  { base: 0.3, amp: 26, freq: 0.005, speed: 0.6, color: 0x2a7f86, alpha: 0.35 },
  { base: 0.48, amp: 24, freq: 0.007, speed: 0.9, color: 0x3fa7a3, alpha: 0.35 },
  { base: 0.66, amp: 20, freq: 0.01, speed: 1.2, color: 0x7fd0c7, alpha: 0.3 },
  { base: 0.84, amp: 16, freq: 0.013, speed: 1.6, color: 0x9fdcd3, alpha: 0.22 },
];

export default function WaveBackground({ full = false }: { full?: boolean }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;

    (async () => {
      const { Application, Graphics } = await import("pixi.js"); // import dynamique : jamais côté serveur
      const app = new Application();
      await app.init({
        resizeTo: host.current!,
        backgroundAlpha: 0,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio, 2), // net sur mobile sans surcharger le GPU
        autoDensity: true,
      });
      if (cancelled) {
        app.destroy(true, { children: true });
        return;
      }
      host.current!.appendChild(app.canvas);

      const g = new Graphics();
      app.stage.addChild(g);

      let t = 0;
      const draw = () => {
        const { width: w, height: h } = app.screen;
        g.clear();
        (full ? FULL_LAYERS : HEADER_LAYERS).forEach((L, i) => {
          g.moveTo(0, h);
          for (let x = 0; x <= w + 8; x += 8) {
            const y =
              h * L.base +
              Math.sin(x * L.freq + t * L.speed + i) * L.amp +
              Math.sin(x * L.freq * 2.3 - t * L.speed * 0.7) * L.amp * 0.3;
            g.lineTo(x, y);
          }
          g.lineTo(w, h);
          g.closePath();
          g.fill({ color: L.color, alpha: L.alpha });
        });
      };

      draw();
      app.renderer.on("resize", draw);
      // Accessibilité : pas d'animation si l'utilisateur la refuse.
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        app.ticker.add((tk) => {
          t += tk.deltaTime * 0.02;
          draw();
        });
      }
      destroy = () => app.destroy(true, { children: true });
    })();

    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [full]);

  return <div ref={host} aria-hidden className="absolute inset-0" />;
}
