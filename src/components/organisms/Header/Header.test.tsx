import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import Header from "./Header";

// The login button needs the Next.js router and Supabase, so it gets its own tests.
// Here it is replaced by an empty component so we only test the Header itself.
vi.mock("@/components/organisms/LoginModal/LoginModal", () => ({ default: () => null }));
// The account area (demo login, avatar) has its own logic; here we only test the Header's own links.
vi.mock("./HeaderAccount", () => ({ default: () => null }));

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
