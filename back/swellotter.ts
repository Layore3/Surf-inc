const numericFields = {
  windKmh: "wind_speed",
  windGustKmh: "wind_gust",
  windFromDeg: "wind_from_deg",
  waveHeightM: "wave_height_m",
  swellHeightM: "swell_height_m",
  swellPeriodS: "swell_period_s",
  swellFromDeg: "swell_from_deg",
  surfHeightFt: "surf_ft",
  tideHeightM: "tide_m",
  airTempC: "air_temp_c",
  seaTempC: "sea_temp_c",
  stars: "stars",
} as const;

type NumericSeries = (typeof numericFields)[keyof typeof numericFields];

type Charts = {
  spot: { name: string; region: string; area?: string; lat: number; lon: number; forecast_url: string };
  generated_at?: string;
  time: string[];
  series: Partial<Record<NumericSeries, (number | null)[]>> & {
    wind_type?: ("off-shore" | "cross" | "on-shore" | null)[];
  };
  days?: { tides?: { type: "high" | "low"; time: string; height_m: number }[] | null }[];
};

const timezone = "Europe/London";
const localHourFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: timezone,
  dateStyle: "short",
  timeStyle: "short",
});
const cacheDurationMs = 15 * 60 * 1000;
const cache = new Map<string, { charts: Charts; expiresAt: number }>();

async function fetchCharts(id: string): Promise<
  { charts: Charts } | { status: number; error: string; retryAfter?: string | null }
> {
  const cached = cache.get(id);
  if (cached && cached.expiresAt > Date.now()) return { charts: cached.charts };

  const url = new URL(`https://swellotter.com/api/v1/charts/${id}`);
  url.search = new URLSearchParams({
    days: "2",
    step: "1",
    wind_unit: "kmh",
    series: [...Object.values(numericFields), "wind_type"].join(","),
  }).toString();

  const apiKey = process.env.SWELLOTTER_API_KEY?.trim();
  const response = await fetch(url, {
    headers: apiKey ? { "X-API-Key": apiKey } : {},
    signal: AbortSignal.timeout(5000),
    redirect: "error",
  });

  if (!response.ok) {
    await response.body?.cancel();
    switch (response.status) {
      case 404:
        return { status: 404, error: "Spot introuvable chez SwellOtter." };
      case 429:
        return { status: 503, error: "Quota SwellOtter atteint.", retryAfter: response.headers.get("Retry-After") };
      default:
        return { status: 502, error: "SwellOtter a renvoyé une erreur." };
    }
  } 

  const charts = (await response.json()) as Charts;
  const now = Date.now();
  for (const [spotId, entry] of cache) {
    if (entry.expiresAt <= now) cache.delete(spotId);
  }
  cache.set(id, { charts, expiresAt: now + cacheDurationMs });
  return { charts };
}

export async function getForecast(swellOtterId: string) {
  if (!/^[a-z0-9][a-z0-9_-]{0,127}$/.test(swellOtterId)) {
    return { status: 400, body: { error: "Identifiant SwellOtter invalide." } };
  }

  try {
    const result = await fetchCharts(swellOtterId);
    if ("error" in result) {
      return { status: result.status, retryAfter: result.retryAfter, body: { error: result.error } };
    }

    const localTime = localHourFormat.format(new Date()).replace(" ", "T");
    const localHour = localTime.slice(0, 13) + ":00";
    const { time, series, spot, days, generated_at: generatedAt } = result.charts;
    const index = time.findIndex((date) => date >= localHour);
    if (index === -1) {
      cache.delete(swellOtterId);
      return { status: 404, body: { error: "Aucune prévision à venir pour ce spot." } };
    }

    const hourly = time.slice(index, index + 24).map((forecastAt, offset) => {
      const row = index + offset;
      const measurements = Object.fromEntries(
        Object.entries(numericFields).map(([field, key]) => [field, series[key]?.[row] ?? null]),
      ) as Record<keyof typeof numericFields, number | null>;
      return { forecastAt, ...measurements, windType: series.wind_type?.[row] ?? null };
    });
    const tides = (days ?? [])
      .flatMap((day) => day.tides ?? [])
      .filter((tide) => tide.time >= localTime)
      .sort((left, right) => left.time.localeCompare(right.time))
      .slice(0, 4)
      .map(({ type, time, height_m }) => ({ type, time, heightM: height_m }));

    const body = {
      swellOtterId,
      ...hourly[0],
      timezone,
      generatedAt: generatedAt ?? null,
      spot: {
        name: spot.name,
        region: spot.region,
        area: spot.area ?? null,
        lat: spot.lat,
        lon: spot.lon,
      },
      hourly,
      tides,
      attribution: {
        text: "Swell Otter, data by Open-Meteo (CC BY 4.0)",
        url: spot.forecast_url,
      },
    };
    return { status: 200, body };
  } catch {
    return { status: 502, body: { error: "Impossible de récupérer les prévisions SwellOtter." } };
  }
}


