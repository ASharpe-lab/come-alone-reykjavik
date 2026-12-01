import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Header from "./Header";

const links = [
  { label: "Events", href: "/#events" },
  { label: "City stories", href: "/#city-stories" },
];

describe("Header", () => {
  test("links the logo to the homepage", () => {
    render(<Header links={links} />);
    expect(screen.getByRole("link", { name: "KOMA home" }).getAttribute("href")).toBe("/");
  });

  test("renders one navigation link per item in the links prop", () => {
    render(<Header links={links} />);
    const navigation = screen.getByRole("navigation", { name: "Main navigation" });
    expect(navigation.querySelectorAll("a")).toHaveLength(links.length);
    expect(screen.getByRole("link", { name: "City stories" }).getAttribute("href")).toBe("/#city-stories");
  });

  test("shows the List an event link only when listEventHref is given", () => {
    const { rerender } = render(<Header links={links} />);
    expect(screen.queryByRole("link", { name: /list an event/i })).toBeNull();

    rerender(<Header links={links} listEventHref="/organizer" />);
    expect(screen.getByRole("link", { name: /list an event/i }).getAttribute("href")).toBe("/organizer");
  });
});
