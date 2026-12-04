"use client";

import {
  createElement,
  type ReactElement,
  useState,
  useSyncExternalStore,
} from "react";
import { Spot } from "../spots";

export interface SpotReportJson {
  nom: string;
  region: string;
  frequentation?: string;
  pollution?: string;
  time: string;
  stay_time: number;
}

export interface WeatherApiConditions {
  weather?: string;
  wind?: string;
  swell?: string;
}

export interface SurfSpotProps {
  reports?: readonly SpotReportJson[];
  apiConditions?: WeatherApiConditions;
  name: string;
  region: string;
}

// TODO: Replace with live data once the weather/wind/swell API is available.
export const TEST_API_CONDITIONS: WeatherApiConditions = {
  weather: "Soleil ou soleil couvert",
  wind: "18 km/h Ouest",
  swell: "Modérée (1.2 m)",
};

export const SAMPLE_SPOT_REPORTS: readonly SpotReportJson[] = [
  {
    nom: "LittleSaintJames",
    region: "USA",
    frequentation: "elevée",
    pollution: "tres faible",
    time: "15:24",
    stay_time: 30,
  },
  {
    nom: "LittleSaintJames",
    region: "USA",
    frequentation: "elevée",
    pollution: "tres faible",
    time: "23:10",
    stay_time: 45,
  },
];

const TIME_PATTERN = /^(\d{1,2}):(\d{2})$/;

/**
 * Parses a 24-hour "HH:MM" string into minutes elapsed since midnight.
 */
export function parseTimeToMinutes(timeValue: string): number {
  const match = TIME_PATTERN.exec(timeValue.trim());
  if (!match) {
    throw new Error(`Invalid time format "${timeValue}", expected HH:MM`);
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new Error(`Out-of-range time value "${timeValue}"`);
  }

  return hours * 60 + minutes;
}

/**
 * Returns minutes elapsed since midnight for a given local Date instance.
 */
export function getCurrentTimeInMinutes(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/**
 * Formats minutes since midnight into a 24-hour "HH:MM" string.
 */
export function formatMinutesToTime(totalMinutes: number): string {
  const normalized = ((Math.floor(totalMinutes) % 1440) + 1440) % 1440;
  const hours = String(Math.floor(normalized / 60)).padStart(2, "0");
  const minutes = String(normalized % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/**
 * Counts how many spot JSON entries are still active at currentMinutes
 * (currentMinutes < time + stay_time).
 */
export function countPresentSurfers(
  reports: readonly SpotReportJson[],
  currentMinutes: number,
): number {
  let presentCount = 0;

  for (const report of reports) {
    if (!Number.isFinite(report.stay_time) || report.stay_time < 0) {
      throw new Error(`Invalid stay_time value: ${report.stay_time}`);
    }
    const departureMinutes =
      parseTimeToMinutes(report.time) + report.stay_time;
    if (currentMinutes < departureMinutes) {
      presentCount += 1;
    }
  }

  return presentCount;
}

function subscribeToDeviceMinutes(onStoreChange: () => void): () => void {
  const intervalId = window.setInterval(onStoreChange, 15_000);
  return () => window.clearInterval(intervalId);
}

function getClientDeviceMinutes(): number {
  return getCurrentTimeInMinutes(new Date());
}

function getServerDeviceMinutes(): number | null {
  return null;
}

function preserveFrameValue(value: string | undefined): string {
  return value && value.trim().length > 0 ? value : "\u00A0";
}

function renderStarIcon(isFavorite: boolean): ReactElement {
  return createElement(
    "svg",
    {
      width: 28,
      height: 28,
      viewBox: "0 0 24 24",
      fill: isFavorite ? "#2196F3" : "none",
      stroke: "#2196F3",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true,
    },
    createElement("polygon", {
      points:
        "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2",
    }),
  );
}

function renderIcon(weather: string): ReactElement {
  if (weather === "Soleil ou soleil couvert") {
    return createElement(
      "svg",
      {
        width: 28,
        height: 28,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "#2196F3",
        strokeWidth: 1.9,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
      },
      createElement("path", {
        d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",
      }),
    );
  }

  if (weather === "Pluie") {
    return createElement(
      "svg",
      {
        width: 28,
        height: 28,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "#2196F3",
        strokeWidth: 1.9,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
      },
      createElement("circle", { cx: 12, cy: 12, r: 5 }),
      createElement("path", {
        d: "M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77",
      }),
    );
  }
}

function renderMetricItem(
  label: string,
  value: string | undefined,
  emphasizeValue = false,
): ReactElement {
  const pillClasses = emphasizeValue
    ? "inline-flex min-h-[2.125rem] min-w-[8.5rem] items-center justify-center rounded-full border border-[#0D47A1]/30 bg-[#2196F3] px-4 py-1 font-mono text-sm font-bold text-[#FFFFFF] md:min-h-[2.5rem] md:min-w-[15rem] md:px-6 md:py-1.5 md:text-base lg:min-w-[18rem]"
    : "inline-flex min-h-[2.125rem] min-w-[8.5rem] items-center justify-center rounded-full border border-[#90CAF9] bg-[#FFFFFF] px-4 py-1 text-sm font-semibold text-[#0D47A1] md:min-h-[2.5rem] md:min-w-[15rem] md:px-6 md:py-1.5 md:text-base lg:min-w-[18rem]";

  return createElement(
    "li",
    {
      key: label,
      className:
        "flex min-h-[3.5rem] items-center justify-between gap-3 rounded-xl border border-[#90CAF9] bg-[#E3F2FD]/65 px-4 py-2.5 md:min-h-[4.25rem] md:gap-6 md:px-6 md:py-3.5",
    },
    createElement(
      "div",
      { className: "flex items-center gap-2.5 md:gap-3.5" },
      createElement("span", {
        className: "h-2.5 w-2.5 shrink-0 rounded-full bg-[#2196F3] md:h-3 md:w-3",
        "aria-hidden": true,
      }),
      createElement(
        "span",
        { className: "text-sm font-medium text-[#0D47A1] md:text-base" },
        label,
      ),
    ),
    createElement("span", { className: pillClasses }, preserveFrameValue(value)),
  );
}

export function SurfSpot({
  reports = SAMPLE_SPOT_REPORTS,
  apiConditions = TEST_API_CONDITIONS,
  name = "", 
  region = ""
}: SurfSpotProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [checkedInAtMinutes, setCheckedInAtMinutes] = useState<number | null>(
    null,
  );

  const currentMinutes = useSyncExternalStore(
    subscribeToDeviceMinutes,
    getClientDeviceMinutes,
    getServerDeviceMinutes,
  );

  const primarySpot = reports[0];
  if (!primarySpot) {
    return createElement(
      "main",
      {
        className:
          "flex min-h-screen items-center justify-center px-4 py-10 text-[#0D47A1]",
      },
      createElement(
        "div",
        {
          className:
            "rounded-2xl border border-[#90CAF9] bg-[#FFFFFF]/95 px-8 py-6 text-sm font-medium shadow-sm",
        },
        "Aucune donnée de spot disponible.",
      ),
    );
  }

  const effectiveReports: readonly SpotReportJson[] =
    checkedInAtMinutes === null
      ? reports
      : [
          ...reports,
          {
            nom: name,
            region: region,
            frequentation: primarySpot.frequentation,
            pollution: primarySpot.pollution,
            time: formatMinutesToTime(checkedInAtMinutes),
            stay_time: 30,
          },
        ];

  const surferCount =
    currentMinutes === null
      ? "..."
      : String(countPresentSurfers(effectiveReports, currentMinutes));

  const isCheckedIn = checkedInAtMinutes !== null;

  return createElement(
    "main",
    {
      className:
        "flex min-h-screen items-center justify-center px-4 py-8 md:px-10 md:py-12",
    },
    createElement(
      "article",
      {
        className:
          "flex w-full max-w-sm flex-col gap-5 rounded-2xl border border-[#90CAF9]/80 bg-[#FFFFFF]/95 p-6 shadow-sm md:max-w-2xl md:gap-6 md:p-8 lg:max-w-4xl lg:p-10",
      },
      createElement(
        "header",
        { className: "flex items-start justify-between gap-4" },
        createElement(
          "div",
          { className: "min-w-0" },
          createElement(
            "h1",
            {
              className:
                "truncate text-xl font-bold text-[#0D47A1] md:text-2xl lg:text-3xl",
            },
            name,
          ),
          createElement(
            "p",
            {
              className:
                "mt-0.5 text-xs font-medium text-[#0D47A1]/75 md:text-sm",
            },
            region,
          ),
        ),
        createElement(
          "button",
          {
            type: "button",
            onClick: () => setIsFavorite((prev) => !prev),
            "aria-label": "Ajouter le spot aux favoris",
            "aria-pressed": isFavorite,
            className:
              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#90CAF9] bg-[#E3F2FD]/65 transition-colors hover:bg-[#E3F2FD] md:h-12 md:w-12",
          },
          renderStarIcon(isFavorite),
        ),
      ),
      createElement(
        "section",
        {
          className:
            "flex min-h-[7rem] flex-col items-center justify-center gap-2 rounded-2xl border border-[#90CAF9] bg-[#E3F2FD]/65 px-5 py-5 text-center md:min-h-[9rem] md:gap-3 md:px-8 md:py-7",
          "aria-label": "Météo du spot",
        },
        renderIcon(apiConditions.weather),
        createElement(
          "p",
          {
            className:
              "inline-flex min-h-[2rem] min-w-[11rem] items-center justify-center rounded-full border border-[#90CAF9] bg-[#FFFFFF] px-4 py-1 text-sm font-semibold text-[#0D47A1] md:min-h-[2.5rem] md:min-w-[20rem] md:px-6 md:text-base",
          },
          preserveFrameValue(apiConditions.weather),
        ),
      ),
      createElement(
        "ul",
        { className: "flex flex-col gap-2.5 md:gap-3.5" },
        renderMetricItem("Fréquentation", primarySpot.frequentation),
        renderMetricItem("Pollution", primarySpot.pollution),
      ),
      createElement(
        "ul",
        { className: "flex flex-col gap-2.5 md:gap-3.5" },
        renderMetricItem("Vent", apiConditions.wind),
        renderMetricItem("Agitation", apiConditions.swell),
        renderMetricItem("Surfer présent", surferCount, true),
      ),
      createElement(
        "footer",
        { className: "flex justify-center pt-1 md:pt-2" },
        createElement(
          "button",
          {
            type: "button",
            onClick: () =>
              setCheckedInAtMinutes((prev) =>
                prev === null ? getCurrentTimeInMinutes(new Date()) : null,
              ),
            "aria-pressed": isCheckedIn,
            className: isCheckedIn
              ? "inline-flex min-w-[9.5rem] items-center justify-center rounded-full border border-[#0D47A1] bg-[#0D47A1] px-7 py-2.5 text-sm font-semibold text-[#FFFFFF] shadow-sm transition-colors md:min-w-[15rem] md:px-10 md:py-3 md:text-base"
              : "inline-flex min-w-[9.5rem] items-center justify-center rounded-full border border-[#0D47A1]/30 bg-[#2196F3] px-7 py-2.5 text-sm font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#0D47A1] md:min-w-[15rem] md:px-10 md:py-3 md:text-base",
          },
          isCheckedIn ? "Je pars" : "J'y suis",
        ),
      ),
    ),
  );
}
