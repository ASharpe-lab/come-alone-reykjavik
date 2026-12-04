import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, test, vi } from "vitest";
import Header from "./Header";

vi.mock("@/components/organisms/LoginModal/LoginModal", () => ({
  default: () => <button type="button">Log in</button>,
}));
vi.mock("@/components/organisms/VisitorLogin/VisitorLogin", () => ({
  default: ({ triggerClassName, organizerTrigger }: {
    triggerClassName?: string;
    organizerTrigger?: { label: ReactNode };
  }) => (
    <>
      {triggerClassName && <button type="button">Log in</button>}
      {organizerTrigger && <button type="button">{organizerTrigger.label}</button>}
    </>
  ),
}));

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

  test("shows one Supabase login and preserves the organizer action", () => {
    const { rerender } = render(<Header links={links} />);
    expect(screen.getAllByRole("button", { name: "Log in" })).toHaveLength(1);
    expect(screen.getByRole("button", { name: /list an event/i })).toBeTruthy();

    rerender(<Header links={links} listEventHref="/organizer" />);
    expect(screen.getAllByRole("button", { name: "Log in" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: /list an event/i }).getAttribute("href")).toBe("/organizer");
    expect(screen.getAllByRole("link", { name: /list an event/i })).toHaveLength(1);
  });
});
