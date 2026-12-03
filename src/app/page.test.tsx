import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Home from "./page";

// The login button needs a real Supabase project, which the tests don't use.
vi.mock("@/components/organisms/LoginModal/LoginModal", () => ({ default: () => null }));

test("homepage has one h1 and a City stories section with a heading", () => {
  const { container } = render(<Home params={Promise.resolve({})} searchParams={Promise.resolve({})} />);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  const cityStories = container.querySelector("#city-stories");
  expect(cityStories?.querySelector("h2")).toBeTruthy();
});
