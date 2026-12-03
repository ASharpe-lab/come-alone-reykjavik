import { describe, expect, test } from "vitest";
import { mapUrl, placeQueries } from "./places";

describe("placeQueries", () => {
  test("searches the venue first, then the area", () => {
    expect(placeQueries("Leir Studio · Grandi")).toEqual(["Leir Studio", "Grandi"]);
  });

  test("leaves out words that are not real places", () => {
    expect(placeQueries("Mengi · City centre")).toEqual(["Mengi"]);
    expect(placeQueries("Sundhöllin · Downtown")).toEqual(["Sundhöllin"]);
    expect(placeQueries("Café · Outside city centre")).toEqual(["Café"]);
  });
});

test("mapUrl points OpenStreetMap at the place", () => {
  expect(mapUrl(64.145, -21.932)).toBe("https://www.openstreetmap.org/?mlat=64.145&mlon=-21.932#map=17/64.145/-21.932");
});
