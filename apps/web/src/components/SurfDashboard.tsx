"use client";

import {
  type ApiHealthResponse,
  DEFAULT_WAVE_CONFIG,
  type WaveSimulationConfig,
} from "@surf-inc/shared";
import { RefreshCw, Server, SlidersHorizontal, Waves } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { PixiStage } from "@/components/PixiStage";

type ApiConnectionState =
  | { status: "loading" }
  | { status: "connected"; payload: ApiHealthResponse }
  | { status: "error"; message: string };

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export function SurfDashboard() {
  const [config, setConfig] =
    useState<WaveSimulationConfig>(DEFAULT_WAVE_CONFIG);
  const [apiState, setApiState] = useState<ApiConnectionState>({
    status: "loading",
  });
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    setApiState({ status: "loading" });
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} from ${API_BASE_URL}/health`);
      }
      const data = (await response.json()) as ApiHealthResponse;
      setApiState({ status: "connected", payload: data });
      setConfig(data.wavePreset);
    } catch (error) {
      setApiState({
        status: "error",
        message:
          error instanceof Error ? error.message : "Unable to reach API.",
      });
    }
  }, []);

  useEffect(() => {
    void fetchHealth();
  }, [fetchHealth]);

  async function handlePersistPreset() {
    setSaving(true);
    setSaveMessage(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/wave-preset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (!response.ok) {
        const errorBody = (await response.json()) as { error?: string };
        throw new Error(errorBody.error ?? `HTTP ${response.status}`);
      }
      const updated = (await response.json()) as WaveSimulationConfig;
      setConfig(updated);
      setSaveMessage("Preset saved on Express API.");
    } catch (error) {
      setSaveMessage(
        error instanceof Error ? error.message : "Failed to save preset.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border-2 border-[#1E1B4B] bg-[#FFFFFF] p-5 shadow-[4px_4px_0px_#1E1B4B]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-sm border-2 border-[#1E1B4B] bg-[#FED7AA]">
            <Waves className="h-5 w-5 text-[#1E1B4B]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide text-[#1E1B4B] uppercase">
              Surf-inc
            </h1>
            <p className="text-sm text-[#64748B]">
              Next.js, Tailwind CSS, PixiJS, and Express workspace
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void fetchHealth()}
          className="inline-flex items-center gap-2 rounded-sm border-2 border-[#1E1B4B] bg-[#CCFBF1] px-4 py-2 text-sm font-semibold text-[#1E1B4B] shadow-[3px_3px_0px_#1E1B4B] transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <RefreshCw className="h-4 w-4" />
          Check API
        </button>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <section className="overflow-hidden rounded-md border-2 border-[#1E1B4B] bg-[#FFFFFF] shadow-[4px_4px_0px_#1E1B4B] md:col-span-2">
          <div className="flex items-center justify-between border-b-2 border-[#1E1B4B] bg-[#DDD6FE] px-4 py-2.5">
            <span className="text-xs font-bold tracking-wide text-[#1E1B4B] uppercase">
              PixiJS Canvas Stage
            </span>
            <span className="rounded-sm border border-[#1E1B4B] bg-[#FFFFFF] px-2 py-0.5 text-xs font-medium text-[#1E1B4B]">
              WebGL / Ticker
            </span>
          </div>
          <div className="p-4">
            <PixiStage config={config} />
          </div>
        </section>

        <aside className="flex flex-col gap-6">
          <section className="overflow-hidden rounded-md border-2 border-[#1E1B4B] bg-[#FFFFFF] shadow-[4px_4px_0px_#1E1B4B]">
            <div className="flex items-center gap-2 border-b-2 border-[#1E1B4B] bg-[#FED7AA] px-4 py-2.5">
              <SlidersHorizontal className="h-4 w-4 text-[#1E1B4B]" />
              <h2 className="text-xs font-bold tracking-wide text-[#1E1B4B] uppercase">
                Wave Controls
              </h2>
            </div>

            <div className="flex flex-col gap-4 p-4">
              <label className="flex flex-col gap-1.5 text-sm font-medium text-[#1E1B4B]">
                <span className="flex justify-between">
                  <span>Amplitude</span>
                  <span className="text-[#64748B]">{config.amplitude}px</span>
                </span>
                <input
                  type="range"
                  min={4}
                  max={80}
                  step={1}
                  value={config.amplitude}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      amplitude: Number(event.target.value),
                    }))
                  }
                  className="accent-[#1E1B4B]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-medium text-[#1E1B4B]">
                <span className="flex justify-between">
                  <span>Frequency</span>
                  <span className="text-[#64748B]">
                    {config.frequency.toFixed(3)}
                  </span>
                </span>
                <input
                  type="range"
                  min={0.004}
                  max={0.06}
                  step={0.002}
                  value={config.frequency}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      frequency: Number(event.target.value),
                    }))
                  }
                  className="accent-[#1E1B4B]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-medium text-[#1E1B4B]">
                <span className="flex justify-between">
                  <span>Speed</span>
                  <span className="text-[#64748B]">
                    {config.speed.toFixed(1)}x
                  </span>
                </span>
                <input
                  type="range"
                  min={0.2}
                  max={5}
                  step={0.1}
                  value={config.speed}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      speed: Number(event.target.value),
                    }))
                  }
                  className="accent-[#1E1B4B]"
                />
              </label>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handlePersistPreset()}
                className="mt-1 rounded-sm border-2 border-[#1E1B4B] bg-[#FED7AA] px-4 py-2 text-sm font-semibold text-[#1E1B4B] shadow-[3px_3px_0px_#1E1B4B] transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-60"
              >
                {saving ? "Syncing..." : "Sync Preset to API"}
              </button>

              {saveMessage ? (
                <p className="text-xs font-medium text-[#1E1B4B]">
                  {saveMessage}
                </p>
              ) : null}
            </div>
          </section>

          <section className="overflow-hidden rounded-md border-2 border-[#1E1B4B] bg-[#FFFFFF] shadow-[4px_4px_0px_#1E1B4B]">
            <div className="flex items-center gap-2 border-b-2 border-[#1E1B4B] bg-[#FEF9C3] px-4 py-2.5">
              <Server className="h-4 w-4 text-[#1E1B4B]" />
              <h2 className="text-xs font-bold tracking-wide text-[#1E1B4B] uppercase">
                Express API Status
              </h2>
            </div>

            <div className="p-4 text-sm text-[#1E1B4B]">
              {apiState.status === "loading" ? (
                <p className="text-[#64748B]">Checking {API_BASE_URL}...</p>
              ) : apiState.status === "connected" ? (
                <div className="flex flex-col gap-1">
                  <p className="font-semibold">
                    Connected ({apiState.payload.service})
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {apiState.payload.timestamp}
                  </p>
                </div>
              ) : (
                <div className="rounded-sm border border-[#1E1B4B] bg-[#FCE7F3] p-2.5 text-xs">
                  <p className="font-semibold">API unreachable</p>
                  <p className="mt-0.5 text-[#64748B]">{apiState.message}</p>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
