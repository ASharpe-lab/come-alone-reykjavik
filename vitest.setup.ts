import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Remove rendered components after each test so tests do not affect each other.
afterEach(() => {
  cleanup();
});

// The Next.js router only exists inside a running Next.js app.
// In tests, components get a fake router that does nothing, and the current page is "/".
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), back: vi.fn(), forward: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  redirect: vi.fn(),
  notFound: vi.fn(),
}));

// next/font/google only works inside the Next.js build, not in Vitest.
// In tests every font returns a simple class name, so components can still render.
// If a component imports a new Google font, add its name to this list.
vi.mock("next/font/google", () => {
  const font = () => ({ className: "test-font", style: { fontFamily: "test-font" }, variable: "--test-font" });
  return { Bebas_Neue: font, Geist: font, Permanent_Marker: font, Space_Grotesk: font, Tinos: font };
});
