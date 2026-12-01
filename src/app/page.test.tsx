import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Home from "./page";

test("homepage has one h1 and the City stories section", () => {
  render(<Home />);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getByRole("heading", { level: 2, name: "City stories" })).toBeTruthy();
});
