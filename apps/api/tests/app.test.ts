import { DEFAULT_WAVE_CONFIG } from "@surf-inc/shared";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

describe("Surf-inc Express API", () => {
  it("returns ok status and default preset on GET /health", async () => {
    const app = createApp();
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.service).toBe("surf-inc-api");
    expect(response.body.status).toBe("ok");
    expect(response.body.wavePreset).toEqual(DEFAULT_WAVE_CONFIG);
  });

  it("validates and updates wave preset on POST /api/wave-preset", async () => {
    const app = createApp();
    const updateResponse = await request(app)
      .post("/api/wave-preset")
      .send({ amplitude: 42, speed: 2.5 });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.amplitude).toBe(42);
    expect(updateResponse.body.speed).toBe(2.5);

    const getResponse = await request(app).get("/api/wave-preset");
    expect(getResponse.status).toBe(200);
    expect(getResponse.body.amplitude).toBe(42);
  });

  it("rejects invalid hex colors with HTTP 400", async () => {
    const app = createApp();
    const response = await request(app)
      .post("/api/wave-preset")
      .send({ crestColor: "not-a-hex" });

    expect(response.status).toBe(400);
    expect(response.body.error).toContain("6-digit hex color");
  });
});
