"use client";

import { useEffect, useRef, useState } from "react";
import type { Forecast } from "@/lib/weather";
import styles from "./EventCard.module.css";

type WeatherState =
  | { status: "waiting" }
  | { status: "loading" }
  | { status: "ready"; forecast: Forecast }
  | { status: "past" }
  | { status: "too-far" }
  | { status: "error" };

const FORECAST_DAYS = 16;

/** The first "HH:MM" in a schedule like "Friday, 20:00–22:30" is the start hour. */
export function startHour(schedule: string): number | null {
  const match = /(\d{1,2}):\d{2}/.exec(schedule);
  return match ? Number(match[1]) : null;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function lastForecastDay(): string {
  const date = new Date(`${today()}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + FORECAST_DAYS - 1);
  return date.toISOString().slice(0, 10);
}

/**
 * Shows the forecast for when the event starts (issue #28).
 * It only asks our server once the event details are opened, not for every card on the page.
 */
export default function EventWeather({ date, schedule }: { date?: string; schedule: string }) {
  const [state, setState] = useState<WeatherState>({ status: "waiting" });
  const ref = useRef<HTMLDivElement>(null);
  const hour = startHour(schedule);

  useEffect(() => {
    const dialog = ref.current?.closest("dialog");
    if (!date || hour === null || !dialog) return;

    let started = false;
    const load = async () => {
      if (started || !dialog.open) return;
      started = true;

      if (date < today()) return setState({ status: "past" });
      if (date > lastForecastDay()) return setState({ status: "too-far" });

      setState({ status: "loading" });
      try {
        const response = await fetch(`/api/weather?date=${date}&hour=${hour}`);
        if (!response.ok) throw new Error(String(response.status));
        setState({ status: "ready", forecast: (await response.json()) as Forecast });
      } catch {
        setState({ status: "error" });
      }
    };

    // Run when the dialog opens.
    const observer = new MutationObserver(load);
    observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
    load();
    return () => observer.disconnect();
  }, [date, hour]);

  if (!date || hour === null) return null;

  return (
    <div className={styles.detailsWeather} ref={ref} aria-live="polite">
      <p className={styles.detailsWeatherLabel}>Weather in Reykjavík at {String(hour).padStart(2, "0")}:00</p>
      <p>{message(state)}</p>
    </div>
  );
}

function message(state: WeatherState): string {
  switch (state.status) {
    case "waiting":
    case "loading":
      return "Loading the forecast…";
    case "past":
      return "This event has already happened.";
    case "too-far":
      return `The forecast is available ${FORECAST_DAYS} days before the event.`;
    case "error":
      return "The forecast could not be loaded right now.";
    case "ready": {
      const { description, temperature, windSpeed, precipitationChance } = state.forecast;
      const rain = precipitationChance === null ? "" : `, ${precipitationChance}% chance of rain`;
      return `${description}, ${temperature} °C, wind ${windSpeed} m/s${rain}.`;
    }
  }
}
