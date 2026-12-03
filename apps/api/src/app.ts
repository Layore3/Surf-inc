import {
  type ApiHealthResponse,
  DEFAULT_WAVE_CONFIG,
  parseWaveConfig,
  type WaveSimulationConfig,
} from "@surf-inc/shared";
import cors from "cors";
import express, { type Express, type Request, type Response } from "express";

export interface CreateAppOptions {
  corsOrigin?: string;
}

/**
 * Builds the configured Express application without binding a network port.
 */
export function createApp(options: CreateAppOptions = {}): Express {
  const app = express();
  let currentPreset: WaveSimulationConfig = { ...DEFAULT_WAVE_CONFIG };

  app.use(
    cors({
      origin: options.corsOrigin ?? "http://localhost:3000",
    }),
  );
  app.use(express.json());

  app.get("/health", (_req: Request, res: Response<ApiHealthResponse>) => {
    res.json({
      service: "surf-inc-api",
      status: "ok",
      timestamp: new Date().toISOString(),
      wavePreset: currentPreset,
    });
  });

  app.get(
    "/api/wave-preset",
    (_req: Request, res: Response<WaveSimulationConfig>) => {
      res.json(currentPreset);
    },
  );

  app.post("/api/wave-preset", (req: Request, res: Response) => {
    try {
      const body =
        typeof req.body === "object" && req.body !== null
          ? (req.body as Partial<WaveSimulationConfig>)
          : {};
      currentPreset = parseWaveConfig(body);
      res.json(currentPreset);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Invalid wave preset payload";
      res.status(400).json({ error: message });
    }
  });

  return app;
}
