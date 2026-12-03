import { cacheLife } from "next/cache";

// Where we look when a venue can't be found: the centre of Reykjavík.
export const REYKJAVIK = { name: "Reykjavík", latitude: 64.1466, longitude: -21.9426 };

export type Place = {
  name: string;
  latitude: number;
  longitude: number;
  /** false when we used the city centre because the venue was not found. */
  found: boolean;
  mapUrl: string;
};

// The part of the OpenStreetMap (Nominatim) answer that we use.
type NominatimResult = { name: string; lat: string; lon: string };

/**
 * A venue like "Leir Studio · Grandi" gives two searches: the venue, then the area.
 * The words "City centre" and "Downtown" are left out: they are not real places.
 */
export function placeQueries(venue: string): string[] {
  return venue
    .split("·")
    .map((part) => part.trim())
    .filter((part) => part && !/^(city cent(re|er)|downtown|outside( the)? city cent(re|er))$/i.test(part));
}

export function mapUrl(latitude: number, longitude: number): string {
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`;
}

/**
 * Asks OpenStreetMap's free place search (Nominatim) where a place is.
 * Its rules ask for a name for our app and for caching: 'use cache' keeps every
 * answer for days, so each venue is only looked up once.
 */
async function searchPlace(query: string): Promise<NominatimResult | null> {
  "use cache";
  cacheLife("days");

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({
    q: `${query}, Reykjavík`,
    format: "jsonv2",
    limit: "1",
    countrycodes: "is",
  }).toString();

  const response = await fetch(url, {
    headers: { "User-Agent": "KOMA student project (https://come-alone-reykjavik.vercel.app)" },
  });
  if (!response.ok) throw new Error(`Nominatim answered ${response.status}`);
  const results = (await response.json()) as NominatimResult[];
  return results[0] ?? null;
}

/** Finds the venue of an event. Falls back to the centre of Reykjavík. */
export async function findPlace(venue: string): Promise<Place> {
  for (const query of placeQueries(venue)) {
    const result = await searchPlace(query);
    if (result) {
      const latitude = Number(result.lat);
      const longitude = Number(result.lon);
      return { name: result.name || query, latitude, longitude, found: true, mapUrl: mapUrl(latitude, longitude) };
    }
  }
  return { ...REYKJAVIK, found: false, mapUrl: mapUrl(REYKJAVIK.latitude, REYKJAVIK.longitude) };
}
