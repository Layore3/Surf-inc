import type { WaveSimulationConfig } from "@surf-inc/shared";

export interface WavePoint {
  x: number;
  y: number;
}

export interface ComputeWaveOptions {
  width: number;
  baseY: number;
  phase: number;
  stepPx?: number;
  amplitudeScale?: number;
}

/**
 * Computes evenly sampled points along a sinusoidal wave curve for PixiJS rendering.
 */
export function computeWavePoints(
  config: WaveSimulationConfig,
  options: ComputeWaveOptions,
): WavePoint[] {
  const stepPx = options.stepPx ?? 16;
  const amplitudeScale = options.amplitudeScale ?? 1;
  if (options.width <= 0 || stepPx <= 0) {
    return [];
  }

  const points: WavePoint[] = [];
  for (let x = 0; x <= options.width; x += stepPx) {
    const y =
      options.baseY +
      Math.sin(x * config.frequency + options.phase) *
        config.amplitude *
        amplitudeScale;
    points.push({ x, y });
  }

  const lastPoint = points[points.length - 1];
  if (lastPoint && lastPoint.x < options.width) {
    const y =
      options.baseY +
      Math.sin(options.width * config.frequency + options.phase) *
        config.amplitude *
        amplitudeScale;
    points.push({ x: options.width, y });
  }

  return points;
}

/**
 * Converts a 6-digit hex color string (e.g. #BAE6FD) into a numeric RGB integer for PixiJS.
 */
export function hexColorToNumber(hex: string): number {
  return Number.parseInt(hex.slice(1), 16);
}
