import { cacheLife } from "next/cache";

// Open-Meteo gives a forecast for today and the next 15 days.
export const FORECAST_DAYS = 16;

export type Forecast = {
  date: string;
  hour: number;
  temperature: number;
  precipitationChance: number | null;
  windSpeed: number;
  description: string;
};

// The part of the Open-Meteo answer that we use.
type OpenMeteoDay = {
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: (number | null)[];
    weather_code: number[];
    wind_speed_10m: number[];
  };
};

/** Adds days to a date written as YYYY-MM-DD. */
export function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** Checks the ?date=YYYY-MM-DD&hour=HH query before we call the weather service. */
export function parseWeatherQuery(
  params: URLSearchParams,
  today: string,
): { date: string; hour: number } | { error: string } {
  const date = params.get("date") ?? "";
  const hourText = params.get("hour") ?? "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    return { error: "date must look like 2026-12-04" };
  }
  if (!/^\d{1,2}$/.test(hourText) || Number(hourText) > 23) {
    return { error: "hour must be a number from 0 to 23" };
  }
  if (date < today || date > addDays(today, FORECAST_DAYS - 1)) {
    return { error: `the forecast only covers the next ${FORECAST_DAYS} days` };
  }
  return { date, hour: Number(hourText) };
}

/**
 * Gets the hourly forecast for one day and one place from Open-Meteo (free, no API key).
 * 'use cache' keeps the answer for about an hour, so many visitors looking at
 * events on the same day and place only cause one request: this protects us from rate limits.
 */
export async function getDayForecast(date: string, latitude: number, longitude: number): Promise<OpenMeteoDay> {
  "use cache";
  cacheLife("hours");

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    // Two decimals is about 1 km: close enough for the weather, and nearby venues share the cache.
    latitude: latitude.toFixed(2),
    longitude: longitude.toFixed(2),
    hourly: "temperature_2m,precipitation_probability,weather_code,wind_speed_10m",
    wind_speed_unit: "ms",
    timezone: "Atlantic/Reykjavik",
    start_date: date,
    end_date: date,
  }).toString();

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
  return (await response.json()) as OpenMeteoDay;
}

/** Picks the hour of the event from the day's forecast. */
export function pickHour(day: OpenMeteoDay, date: string, hour: number): Forecast | null {
  const time = `${date}T${String(hour).padStart(2, "0")}:00`;
  const index = day.hourly.time.indexOf(time);
  if (index === -1) return null;

  return {
    date,
    hour,
    temperature: Math.round(day.hourly.temperature_2m[index]),
    precipitationChance: day.hourly.precipitation_probability[index],
    windSpeed: Math.round(day.hourly.wind_speed_10m[index]),
    description: describeWeatherCode(day.hourly.weather_code[index]),
  };
}

/** Turns the WMO weather code from Open-Meteo into a few plain words. */
export function describeWeatherCode(code: number): string {
  if (code === 0) return "Clear sky";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Cloudy";
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorm";
}
