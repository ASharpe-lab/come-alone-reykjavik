import type { NextRequest } from "next/server";
import { findPlace, mapUrl, REYKJAVIK, type Place } from "@/lib/places";
import { getDayForecast, parseWeatherQuery, pickHour } from "@/lib/weather";

// GET /api/weather?date=2026-12-04&hour=20&place=Mengi
// Two APIs, combined on our server: OpenStreetMap finds where the venue is,
// then Open-Meteo gives the weather at that exact place and time.
// The browser only ever talks to KOMA.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const today = new Date().toISOString().slice(0, 10);

  const query = parseWeatherQuery(params, today);
  if ("error" in query) {
    return Response.json({ error: query.error }, { status: 400 });
  }

  const venue = (params.get("place") ?? "").trim().slice(0, 160);
  let place: Place = { ...REYKJAVIK, found: false, mapUrl: mapUrl(REYKJAVIK.latitude, REYKJAVIK.longitude) };
  if (venue) {
    try {
      place = await findPlace(venue);
    } catch {
      // If the place search is down, we still show the weather for the city centre.
    }
  }

  try {
    const day = await getDayForecast(query.date, place.latitude, place.longitude);
    const forecast = pickHour(day, query.date, query.hour);
    if (!forecast) {
      return Response.json({ error: "no forecast for that hour" }, { status: 404 });
    }
    return Response.json({ ...forecast, place });
  } catch {
    return Response.json({ error: "the weather service is not available right now" }, { status: 502 });
  }
}
