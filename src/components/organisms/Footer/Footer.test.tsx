import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Footer from "./Footer";

const props = {
  links: [
    { label: "Events", href: "/#events" },
    { label: "City stories", href: "/#city-stories" },
  ],
  tagline: "Small events, easy to go to alone.",
  copyright: "© 2026 KOMA",
};

describe("Footer", () => {
  test("shows the tagline and copyright from props", () => {
    render(<Footer {...props} />);
    expect(screen.getByText(props.tagline)).toBeTruthy();
    expect(screen.getByText(props.copyright)).toBeTruthy();
  });

  test("renders one footer link per item in the links prop", () => {
    render(<Footer {...props} />);
    const navigation = screen.getByRole("navigation", { name: "Footer navigation" });
    expect(navigation.querySelectorAll("a")).toHaveLength(props.links.length);
  });
});
