import { DEFAULT_WAVE_CONFIG } from "@surf-inc/shared";
import { describe, expect, it } from "vitest";
import { computeWavePoints, hexColorToNumber } from "../src/lib/waveGeometry";

describe("waveGeometry helpers", () => {
  it("computes wave points covering the full stage width", () => {
    const points = computeWavePoints(DEFAULT_WAVE_CONFIG, {
      width: 300,
      baseY: 160,
      phase: 0,
      stepPx: 20,
    });

    expect(points[0]).toEqual({ x: 0, y: 160 });
    expect(points[points.length - 1]?.x).toBe(300);
  });

  it("converts hex colors to numeric integers", () => {
    expect(hexColorToNumber("#BAE6FD")).toBe(0xbae6fd);
  });
});
