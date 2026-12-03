import { describe, expect, test } from "vitest";
import { describeWeatherCode, parseWeatherQuery, pickHour } from "./weather";

const today = "2026-12-03";
const query = (text: string) => parseWeatherQuery(new URLSearchParams(text), today);

describe("parseWeatherQuery", () => {
  test("accepts a date in the next 16 days and an hour from 0 to 23", () => {
    expect(query("date=2026-12-05&hour=20")).toEqual({ date: "2026-12-05", hour: 20 });
  });

  test("rejects a wrong date, a wrong hour and dates outside the forecast", () => {
    expect(query("date=hello&hour=20")).toHaveProperty("error");
    expect(query("date=2026-12-05&hour=25")).toHaveProperty("error");
    expect(query("date=2026-12-02&hour=20")).toHaveProperty("error"); // yesterday
    expect(query("date=2026-12-19&hour=20")).toHaveProperty("error"); // 16 days ahead
  });
});

describe("pickHour", () => {
  const day = {
    hourly: {
      time: ["2026-12-05T19:00", "2026-12-05T20:00"],
      temperature_2m: [4.4, 5.6],
      precipitation_probability: [80, 93],
      weather_code: [61, 51],
      wind_speed_10m: [9.2, 10.4],
    },
  };

  test("returns the forecast for the event hour, rounded", () => {
    expect(pickHour(day, "2026-12-05", 20)).toEqual({
      date: "2026-12-05",
      hour: 20,
      temperature: 6,
      precipitationChance: 93,
      windSpeed: 10,
      description: "Drizzle",
    });
  });

  test("returns null when the hour is not in the forecast", () => {
    expect(pickHour(day, "2026-12-05", 8)).toBeNull();
  });
});

test("describeWeatherCode turns weather codes into plain words", () => {
  expect(describeWeatherCode(0)).toBe("Clear sky");
  expect(describeWeatherCode(63)).toBe("Rain");
  expect(describeWeatherCode(73)).toBe("Snow");
});
