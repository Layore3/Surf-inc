import { describe, expect, it } from "vitest";
import { DEFAULT_WAVE_CONFIG, parseWaveConfig } from "../src/index.js";

describe("parseWaveConfig", () => {
  it("returns default wave config when given an empty partial", () => {
    expect(parseWaveConfig({})).toEqual(DEFAULT_WAVE_CONFIG);
  });

  it("clamps numeric bounds for finite values", () => {
    const result = parseWaveConfig({
      amplitude: 200,
      frequency: -1,
      speed: 12,
      crestColor: "#DDD6FE",
      foamColor: "#CCFBF1",
    });

    expect(result).toEqual({
      amplitude: 80,
      frequency: 0.004,
      speed: 5,
      crestColor: "#DDD6FE",
      foamColor: "#CCFBF1",
    });
  });

  it("throws on invalid hex color or non-finite numeric input", () => {
    expect(() => parseWaveConfig({ crestColor: "blue" })).toThrow(
      "crestColor must be a 6-digit hex color",
    );
    expect(() => parseWaveConfig({ amplitude: Number.NaN })).toThrow(
      "amplitude must be a finite number",
    );
  });
});
