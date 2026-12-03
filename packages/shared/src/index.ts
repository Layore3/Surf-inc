/**
 * Configuration parameters for the PixiJS wave canvas simulation.
 */
export interface WaveSimulationConfig {
  amplitude: number;
  frequency: number;
  speed: number;
  crestColor: string;
  foamColor: string;
}

/**
 * Payload returned by the Express API health endpoint.
 */
export interface ApiHealthResponse {
  service: string;
  status: "ok";
  timestamp: string;
  wavePreset: WaveSimulationConfig;
}

/**
 * Default pastel surf palette and gentle physics preset.
 */
export const DEFAULT_WAVE_CONFIG: WaveSimulationConfig = {
  amplitude: 28,
  frequency: 0.018,
  speed: 1.4,
  crestColor: "#BAE6FD",
  foamColor: "#E0F2FE",
};

const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

function assertBoundedNumber(
  name: string,
  value: number,
  min: number,
  max: number,
): number {
  if (!Number.isFinite(value)) {
    throw new Error(`${name} must be a finite number`);
  }
  return Math.min(max, Math.max(min, value));
}

function assertHexColor(name: string, value: string): string {
  if (!HEX_COLOR_PATTERN.test(value)) {
    throw new Error(`${name} must be a 6-digit hex color`);
  }
  return value;
}

/**
 * Validates and normalizes wave simulation parameters from partial client input.
 * Throws a descriptive Error if any provided value has an invalid type or format.
 */
export function parseWaveConfig(
  input: Partial<WaveSimulationConfig>,
): WaveSimulationConfig {
  const amplitude =
    input.amplitude === undefined
      ? DEFAULT_WAVE_CONFIG.amplitude
      : assertBoundedNumber("amplitude", input.amplitude, 4, 80);

  const frequency =
    input.frequency === undefined
      ? DEFAULT_WAVE_CONFIG.frequency
      : assertBoundedNumber("frequency", input.frequency, 0.004, 0.06);

  const speed =
    input.speed === undefined
      ? DEFAULT_WAVE_CONFIG.speed
      : assertBoundedNumber("speed", input.speed, 0.2, 5);

  const crestColor =
    input.crestColor === undefined
      ? DEFAULT_WAVE_CONFIG.crestColor
      : assertHexColor("crestColor", input.crestColor);

  const foamColor =
    input.foamColor === undefined
      ? DEFAULT_WAVE_CONFIG.foamColor
      : assertHexColor("foamColor", input.foamColor);

  return {
    amplitude,
    frequency,
    speed,
    crestColor,
    foamColor,
  };
}
