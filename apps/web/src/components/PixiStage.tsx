"use client";

import type { WaveSimulationConfig } from "@surf-inc/shared";
import { Application, Graphics } from "pixi.js";
import { useEffect, useRef, useState } from "react";
import { computeWavePoints, hexColorToNumber } from "@/lib/waveGeometry";

interface PixiStageProps {
  config: WaveSimulationConfig;
}

const STAGE_HEIGHT = 320;
const INK_COLOR = 0x1e1b4b;

function drawWaveLayer(
  graphics: Graphics,
  width: number,
  height: number,
  points: { x: number; y: number }[],
  fillColor: number,
): void {
  const firstPoint = points[0];
  if (!firstPoint) {
    return;
  }

  graphics.moveTo(0, height);
  graphics.lineTo(firstPoint.x, firstPoint.y);
  for (const point of points) {
    graphics.lineTo(point.x, point.y);
  }
  graphics.lineTo(width, height);
  graphics.closePath();
  graphics.fill({ color: fillColor });

  graphics.moveTo(firstPoint.x, firstPoint.y);
  for (const point of points) {
    graphics.lineTo(point.x, point.y);
  }
  graphics.stroke({ color: INK_COLOR, width: 2 });
}

export function PixiStage({ config }: PixiStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const configRef = useRef<WaveSimulationConfig>(config);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    let cancelled = false;
    const app = new Application();
    let appInitialized = false;

    async function mountPixi(): Promise<void> {
      if (!container) {
        return;
      }
      try {
        await app.init({
          background: "#E0F2FE",
          antialias: true,
          resizeTo: container,
          resolution: window.devicePixelRatio || 1,
          autoDensity: true,
        });
        appInitialized = true;

        if (cancelled) {
          app.destroy(true);
          return;
        }

        container.replaceChildren(app.canvas);

        const waveGraphics = new Graphics();
        app.stage.addChild(waveGraphics);

        let phase = 0;
        app.ticker.add((ticker) => {
          const activeConfig = configRef.current;
          const width = app.screen.width;
          const height = app.screen.height;
          phase += ticker.deltaTime * 0.035 * activeConfig.speed;

          waveGraphics.clear();

          // Upper sun disc accent in soft butter pastel
          waveGraphics.circle(width - 74, 62, 26);
          waveGraphics.fill({ color: 0xfef9c3 });
          waveGraphics.stroke({ color: INK_COLOR, width: 2 });

          // Back swell layer
          const backPoints = computeWavePoints(activeConfig, {
            width,
            baseY: height * 0.56,
            phase: phase * 0.72,
            amplitudeScale: 0.75,
          });
          drawWaveLayer(
            waveGraphics,
            width,
            height,
            backPoints,
            hexColorToNumber(activeConfig.foamColor),
          );

          // Primary crest layer
          const frontPoints = computeWavePoints(activeConfig, {
            width,
            baseY: height * 0.68,
            phase,
            amplitudeScale: 1,
          });
          drawWaveLayer(
            waveGraphics,
            width,
            height,
            frontPoints,
            hexColorToNumber(activeConfig.crestColor),
          );
        });
      } catch (error) {
        if (!cancelled) {
          setInitError(
            error instanceof Error
              ? error.message
              : "PixiJS renderer failed to initialize.",
          );
        }
      }
    }

    void mountPixi();

    return () => {
      cancelled = true;
      if (appInitialized) {
        app.destroy(true);
      }
    };
  }, []);

  if (initError) {
    return (
      <div
        className="flex h-[320px] items-center justify-center rounded-sm border-2 border-[#1E1B4B] bg-[#FCE7F3] p-6 text-sm font-medium text-[#1E1B4B]"
        role="alert"
      >
        PixiJS initialization error: {initError}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      style={{ height: `${STAGE_HEIGHT}px` }}
      className="w-full overflow-hidden rounded-sm border-2 border-[#1E1B4B] bg-[#E0F2FE]"
      aria-label="PixiJS wave simulation stage"
    />
  );
}
