import type { NextRequest } from "next/server";
import { getDayForecast, parseWeatherQuery, pickHour } from "@/lib/weather";

// GET /api/weather?date=2026-12-04&hour=20
// Our own server asks Open-Meteo, so the browser only ever talks to KOMA.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const today = new Date().toISOString().slice(0, 10);

  const query = parseWeatherQuery(params, today);
  if ("error" in query) {
    return Response.json({ error: query.error }, { status: 400 });
  }

  try {
    const day = await getDayForecast(query.date);
    const forecast = pickHour(day, query.date, query.hour);
    if (!forecast) {
      return Response.json({ error: "no forecast for that hour" }, { status: 404 });
    }
    return Response.json(forecast);
  } catch {
    return Response.json({ error: "the weather service is not available right now" }, { status: 502 });
  }
}
