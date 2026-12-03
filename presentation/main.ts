/**
 * KOMA presentation — slide engine and interactive widgets.
 * Source: src/main.ts → compiled to main.js
 * Build: npm run build
 *
 * This is a classic script (no import/export), so index.html also works
 * when opened straight from the disk with a double-click.
 */

type SectionId = "intro" | "design" | "code" | "qa";

interface Section {
  id: SectionId;
  label: string;
}

interface QrCode {
  addData(data: string): void;
  make(): void;
  createSvgTag(options: { cellSize?: number; margin?: number; scalable?: boolean }): string;
}

/** The qrcode-generator library (loaded from cdnjs in index.html) adds this global. */
type QrFactory = (typeNumber: number, errorCorrectionLevel: "L" | "M" | "Q" | "H") => QrCode;
const qrcodeLib = (): QrFactory | undefined => (window as unknown as { qrcode?: QrFactory }).qrcode;

const SECTIONS: readonly Section[] = [
  { id: "intro", label: "Intro" },
  { id: "design", label: "Design" },
  { id: "code", label: "Programming" },
  { id: "qa", label: "Q&A" },
];

const STORAGE_PREFIX = "koma-presentation:";

/** The deployed app (issue #29). The QR code uses it unless another URL is typed on the slide. */
const LIVE_URL = "https://come-alone-reykjavik.vercel.app/";

/* ---------- small helpers ---------- */

function $<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

function $$<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

/** localStorage can throw (private mode, blocked storage), so every access is guarded. */
const store = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(STORAGE_PREFIX + key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, value);
    } catch {
      /* The deck still works without storage. */
    }
  },
};

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/* ---------- slide engine ---------- */

const slides = $$<HTMLElement>(".slide");
const deck = $<HTMLElement>("#deck");
const counter = $<HTMLElement>("#counter");
const progressFill = $<HTMLElement>(".progress-fill");
const prevButton = $<HTMLButtonElement>("#prev");
const nextButton = $<HTMLButtonElement>("#next");
const sectionButtons = $$<HTMLButtonElement>("[data-jump]");

let current = 0;

function sectionOf(slide: HTMLElement): SectionId {
  return (slide.dataset.section as SectionId | undefined) ?? "intro";
}

function readHash(): number {
  const match = /^#\/(\d+)$/.exec(window.location.hash);
  if (!match) return 0;
  const index = Number(match[1]) - 1;
  return Number.isFinite(index) ? Math.min(Math.max(index, 0), slides.length - 1) : 0;
}

function goTo(index: number, options: { focus?: boolean } = {}): void {
  const target = Math.min(Math.max(index, 0), slides.length - 1);
  current = target;

  slides.forEach((slide, i) => {
    const active = i === target;
    slide.classList.toggle("is-active", active);
    slide.classList.toggle("is-past", i < target);
    slide.inert = !active;
    slide.setAttribute("aria-hidden", String(!active));
    slide.setAttribute("aria-roledescription", "slide");
    slide.setAttribute("aria-label", `${i + 1} of ${slides.length}: ${slide.dataset.title ?? ""}`);
  });

  const slide = slides[target];
  counter.textContent = `${target + 1} / ${slides.length}`;
  progressFill.style.width = `${((target + 1) / slides.length) * 100}%`;
  prevButton.disabled = target === 0;
  nextButton.disabled = target === slides.length - 1;

  const section = sectionOf(slide);
  sectionButtons.forEach((button) => button.setAttribute("aria-current", String(button.dataset.jump === section)));

  document.title = `${slide.dataset.title ?? "KOMA"} · KOMA Presentation`;

  const hash = `#/${target + 1}`;
  if (window.location.hash !== hash) history.replaceState(null, "", hash);

  if (options.focus) slide.focus({ preventScroll: true });
}

const next = (): void => goTo(current + 1);
const prev = (): void => goTo(current - 1);

prevButton.addEventListener("click", prev);
nextButton.addEventListener("click", next);
sectionButtons.forEach((button) =>
  button.addEventListener("click", () => {
    const first = slides.findIndex((slide) => sectionOf(slide) === button.dataset.jump);
    if (first >= 0) goTo(first);
  }),
);
window.addEventListener("hashchange", () => goTo(readHash()));

/* Swipe on touch screens. */
let touchStartX = 0;
let touchStartY = 0;
deck.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
  touchStartY = event.changedTouches[0].clientY;
}, { passive: true });
deck.addEventListener("touchend", (event) => {
  const dx = event.changedTouches[0].clientX - touchStartX;
  const dy = event.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    if (dx < 0) next();
    else prev();
  }
}, { passive: true });

/* ---------- panels: overview, "to fill" ---------- */

const todoToggle = $<HTMLButtonElement>("#todo-toggle");
const todoCount = $<HTMLElement>("#todo-count");
const todoTotal = $$(".slide .todo").length;
todoCount.textContent = String(todoTotal);
function toggleTodos(force?: boolean): void {
  const on = force ?? !document.body.classList.contains("show-todo");
  document.body.classList.toggle("show-todo", on);
  todoToggle.setAttribute("aria-pressed", String(on));
  store.set("show-todo", on ? "1" : "0");
}
todoToggle.addEventListener("click", () => toggleTodos());
if (store.get("show-todo") === "1") toggleTodos(true);

const overview = $<HTMLElement>("#overview");
const overviewGrid = $<HTMLOListElement>("#overview-grid");
const overviewToggle = $<HTMLButtonElement>("#overview-toggle");
let overviewReturnFocus: HTMLElement | null = null;

function buildOverview(): void {
  overviewGrid.replaceChildren(
    ...slides.map((slide, i) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      const section = sectionOf(slide);
      const todos = slide.querySelectorAll(".todo").length;
      button.className = `ov-${section}`;
      button.setAttribute("aria-current", String(i === current));

      const num = document.createElement("span");
      num.className = "ov-num";
      num.textContent = String(i + 1).padStart(2, "0");
      const title = document.createElement("span");
      title.className = "ov-title";
      title.textContent = slide.dataset.title ?? "";
      const meta = document.createElement("span");
      meta.className = "ov-meta";
      const sectionName = document.createElement("span");
      sectionName.textContent = SECTIONS.find((s) => s.id === section)?.label ?? "";
      meta.append(sectionName);
      if (todos > 0) {
        const badge = document.createElement("span");
        badge.className = "ov-todo";
        badge.textContent = `${todos} to fill`;
        meta.append(badge);
      }
      button.append(num, title, meta);
      button.addEventListener("click", () => {
        toggleOverview(false);
        goTo(i, { focus: true });
      });
      item.append(button);
      return item;
    }),
  );
}

function toggleOverview(force?: boolean): void {
  const open = force ?? overview.hidden;
  if (open === !overview.hidden) return;
  overview.hidden = !open;
  overviewToggle.setAttribute("aria-pressed", String(open));
  if (open) {
    overviewReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    buildOverview();
    overviewGrid.querySelector<HTMLButtonElement>('[aria-current="true"]')?.focus();
  } else {
    overviewReturnFocus?.focus();
  }
}
overviewToggle.addEventListener("click", () => toggleOverview());
$<HTMLButtonElement>("#overview-close").addEventListener("click", () => toggleOverview(false));

/* Keep Tab inside the overview dialog while it is open. */
overview.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const focusable = $$<HTMLElement>("button", overview);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

function toggleFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen?.().catch(() => undefined);
}
$<HTMLButtonElement>("#fullscreen").addEventListener("click", toggleFullscreen);

/* ---------- keyboard ---------- */

document.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;

  if (!overview.hidden) {
    if (event.key === "Escape" || event.key.toLowerCase() === "o") {
      event.preventDefault();
      toggleOverview(false);
    }
    return;
  }
  if (isTyping(event.target)) return;

  // Arrow keys inside a widget that uses them (range slider, radio group, pipeline) stay with the widget.
  const target = event.target as HTMLElement | null;
  const ownsArrows = target?.closest('input[type="range"], [role="radiogroup"], #pipeline, #diamond');

  switch (event.key) {
    case "ArrowRight":
    case "PageDown":
      if (ownsArrows && event.key === "ArrowRight") return;
      event.preventDefault();
      next();
      break;
    case "ArrowLeft":
    case "PageUp":
      if (ownsArrows && event.key === "ArrowLeft") return;
      event.preventDefault();
      prev();
      break;
    case " ":
      if (target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement) return;
      event.preventDefault();
      if (event.shiftKey) prev();
      else next();
      break;
    case "Home":
      event.preventDefault();
      goTo(0);
      break;
    case "End":
      event.preventDefault();
      goTo(slides.length - 1);
      break;
    default:
      switch (event.key.toLowerCase()) {
        case "o": toggleOverview(true); break;
        case "r": toggleTodos(); break;
        case "f": toggleFullscreen(); break;
      }
  }
});

/* ---------- QR code for the live app ---------- */

const qr = (() => {
  const input = $<HTMLInputElement>("#live-url");
  const form = $<HTMLFormElement>("#url-form");
  const targets = [
    { box: $<HTMLElement>("#qr"), label: $<HTMLElement>("#qr-url") },
    { box: $<HTMLElement>("#qr-end"), label: $<HTMLElement>("#qr-url-end") },
  ];

  function validUrl(value: string): string | null {
    try {
      const url = new URL(value.trim());
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function render(url: string | null): void {
    for (const { box, label } of targets) {
      box.replaceChildren();
      if (!url) {
        const empty = document.createElement("p");
        empty.className = "qr-empty";
        empty.textContent = "Add the live URL to show the QR code";
        box.append(empty);
        label.textContent = "—";
        continue;
      }
      label.textContent = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
      const makeQr = qrcodeLib();
      if (!makeQr) {
        box.textContent = "QR library did not load — share the link above.";
        continue;
      }
      const code = makeQr(0, "M");
      code.addData(url);
      code.make();
      // The SVG comes from the QR library, built only from the URL the presenter typed.
      box.innerHTML = code.createSvgTag({ margin: 2, scalable: true });
    }
  }

  const fromQuery = validUrl(new URLSearchParams(window.location.search).get("url") ?? "");
  const saved = fromQuery ?? validUrl(store.get("live-url") ?? "") ?? LIVE_URL;
  if (saved) {
    input.value = saved;
    store.set("live-url", saved);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const url = validUrl(input.value);
    input.setCustomValidity(url || !input.value ? "" : "Enter a full URL, starting with https://");
    if (!input.reportValidity()) return;
    store.set("live-url", url ?? "");
    render(url);
  });

  return { start: () => render(saved) };
})();

/* ---------- checklists (demo steps, accessibility, harness) ---------- */

for (const list of $$<HTMLElement>("[data-checklist]")) {
  const key = `check:${list.dataset.checklist}`;
  const saved = new Set((store.get(key) ?? "").split(",").filter(Boolean));
  $$<HTMLButtonElement>("button", list).forEach((button, i) => {
    button.setAttribute("aria-pressed", String(saved.has(String(i))));
    button.addEventListener("click", () => {
      const on = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(on));
      if (on) saved.add(String(i));
      else saved.delete(String(i));
      store.set(key, Array.from(saved).join(","));
    });
  });
}

/* ---------- "from task to feature" pipeline ---------- */

(() => {
  const details = [
    "Issue #50: one task, written as acceptance criteria, on the GitHub board.",
    "Owner: Liubov. Every issue has one owner and a deadline, so two people never build the same thing.",
    "Branch: feature/header-footer — never commit to main.",
    "Pull request #52 got 3 reviews before merging. A human reviews every PR, the agent's too.",
    "Merged on 25 Nov after npm run lint and npm run build passed.",
  ];
  const buttons = $$<HTMLButtonElement>("#pipeline button");
  const detail = $<HTMLElement>("#pipeline-detail");

  function select(index: number): void {
    buttons.forEach((button, i) => {
      button.toggleAttribute("aria-current", false);
      if (i === index) button.setAttribute("aria-current", "step");
      button.classList.toggle("done", i < index);
    });
    detail.textContent = details[index];
  }

  buttons.forEach((button, i) => {
    button.addEventListener("click", () => select(i));
    button.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const nextIndex = (i + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
      buttons[nextIndex].focus();
      select(nextIndex);
    });
  });
})();

/* ---------- double diamond ---------- */

(() => {
  const phases = [
    { title: "Discover", text: "Understand · expert interviews · voice of the customer · user research highlights." },
    { title: "Define", text: "Organize the notes into “How might we” questions, then vote." },
    { title: "Develop", text: "Lightning demos, Crazy 8s sketched alone, the solution sketch, then decide with votes." },
    { title: "Deliver", text: "Storyboard → lo-fi → tested with real people → hi-fi → code." },
  ];
  const buttons = $$<HTMLButtonElement>("#diamond .d-phase");
  const detail = $<HTMLElement>("#phase-detail");

  function select(index: number): void {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    const heading = document.createElement("h3");
    heading.textContent = phases[index].title;
    const text = document.createElement("p");
    text.textContent = phases[index].text;
    detail.replaceChildren(heading, text);
  }

  buttons.forEach((button, i) => {
    button.addEventListener("click", () => select(i));
    button.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const nextIndex = (i + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
      buttons[nextIndex].focus();
      select(nextIndex);
    });
  });
  select(0);
})();

/* ---------- before / after slider ---------- */

(() => {
  // Only runs if the deck has a before/after slide.
  const range = document.querySelector<HTMLInputElement>("#compare-range");
  const compare = document.querySelector<HTMLElement>("#compare");
  if (!range || !compare) return;
  const update = (): void => compare.style.setProperty("--split", `${range.value}%`);
  range.addEventListener("input", update);
  update();
})();

/* ---------- style guide: live WCAG contrast ---------- */

(() => {
  const tokens = [
    { name: "--color-paper", hex: "#f3ecd7" },
    { name: "--color-ink", hex: "#17150f" },
    { name: "--color-accent", hex: "#c7ea36" },
    { name: "--color-orange", hex: "#e84a2f" },
    { name: "--color-yellow", hex: "#e7b83e" },
    { name: "--color-blue", hex: "#4056d6" },
    { name: "--color-muted", hex: "#8c887c" },
  ] as const;

  function luminance(hex: string): number {
    const value = parseInt(hex.slice(1), 16);
    const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }

  function contrast(a: string, b: string): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }

  const container = $<HTMLElement>("#swatches");
  const detail = $<HTMLElement>("#swatch-detail");
  const paper = tokens[0].hex;
  const ink = tokens[1].hex;

  function verdict(ratio: number): HTMLElement {
    const span = document.createElement("span");
    const pass = ratio >= 4.5;
    span.className = pass ? "pass" : ratio >= 3 ? "pass" : "fail";
    span.textContent = `${ratio.toFixed(2)}:1 ${pass ? "AA" : ratio >= 3 ? "AA large" : "fail"}`;
    return span;
  }

  const buttons = tokens.map((token) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "swatch";
    button.setAttribute("role", "listitem");
    button.setAttribute("aria-pressed", "false");
    const chip = document.createElement("span");
    chip.className = "swatch-chip";
    chip.style.background = token.hex;
    const meta = document.createElement("span");
    meta.className = "swatch-meta";
    const name = document.createElement("b");
    name.textContent = token.name.replace("--color-", "");
    meta.append(name, token.hex);
    button.append(chip, meta);

    button.addEventListener("click", () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      detail.replaceChildren(
        `${token.name} on ink `, verdict(contrast(token.hex, ink)),
        ` · on paper `, verdict(contrast(token.hex, paper)),
      );
    });
    return button;
  });
  container.replaceChildren(...buttons);
})();

/* ---------- loading / empty / error states ---------- */

(() => {
  type CardState = "ready" | "loading" | "empty" | "error";
  const demo = $<HTMLElement>("#state-demo");
  const radios = $$<HTMLButtonElement>('[role="radiogroup"] [data-state]');

  function card(): HTMLElement {
    const template = $<HTMLElement>(".event-card");
    const clone = template.cloneNode(true) as HTMLElement;
    clone.classList.remove("tilt-r");
    return clone;
  }

  function box(kind: "empty" | "error"): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.className = `state-box ${kind === "error" ? "state-error" : ""}`;
    const heading = document.createElement("h3");
    const text = document.createElement("p");
    const action = document.createElement("button");
    action.type = "button";
    action.className = "btn";
    if (kind === "empty") {
      heading.textContent = "Nothing tonight";
      text.textContent = "No events match these filters. Try another day or clear the filters.";
      action.textContent = "Clear filters";
    } else {
      heading.textContent = "We couldn't load events";
      text.textContent = "The events service didn't answer. Your filters are kept.";
      action.textContent = "Try again";
      wrapper.setAttribute("role", "alert");
    }
    action.addEventListener("click", () => show("loading", true));
    wrapper.append(heading, text, action);
    return wrapper;
  }

  function skeleton(): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.className = "state-box";
    wrapper.setAttribute("aria-busy", "true");
    wrapper.setAttribute("aria-label", "Loading events");
    for (const height of [150, 26, 16]) {
      const bar = document.createElement("span");
      bar.className = "skeleton";
      bar.style.height = `${height}px`;
      bar.style.border = "2px solid var(--color-ink)";
      wrapper.append(bar);
    }
    return wrapper;
  }

  let pending: number | undefined;

  function show(state: CardState, thenReady = false): void {
    if (pending !== undefined) window.clearTimeout(pending);
    radios.forEach((radio) => {
      const on = radio.dataset.state === state;
      radio.setAttribute("aria-checked", String(on));
      radio.tabIndex = on ? 0 : -1;
    });
    demo.replaceChildren(
      state === "ready" ? card() : state === "loading" ? skeleton() : box(state),
    );
    if (thenReady) pending = window.setTimeout(() => show("ready"), 1400);
  }

  radios.forEach((radio, i) => {
    radio.addEventListener("click", () => show(radio.dataset.state as CardState));
    radio.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key)) return;
      event.preventDefault();
      const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
      const nextRadio = radios[(i + step + radios.length) % radios.length];
      nextRadio.focus();
      show(nextRadio.dataset.state as CardState);
    });
  });
  show("ready");
})();

/* ---------- architecture diagram ---------- */

(() => {
  const descriptions: Record<string, string> = {
    phone: "The visitor's phone. It only ever talks to our own server, never to the APIs directly.",
    server: "Our Next.js route /api/weather combines the two APIs: venue → coordinates → weather at that place and time. It checks every request and caches the answers.",
    places: "OpenStreetMap (Nominatim), API 1: finds where the venue is, e.g. Harpa. Free, no key. Cached for days, as its usage rules ask.",
    weather: "Open-Meteo, API 2: the weather at that exact place when the event starts. Free, no key. Cached for an hour, so 100 visitors make one request.",
    events: "Supabase: sign-up, login and sessions (#63). Events are still saved in the browser; a Supabase events table is the next step (#25).",
    mcp: "Planned: Supabase's read-only MCP server, so an AI assistant could answer 'find me a free event tonight'. We did not get access to the Supabase project in time (#36).",
  };
  const nodes = $$<HTMLButtonElement>("#arch .node");
  const detail = $<HTMLElement>("#arch-detail");
  nodes.forEach((node) =>
    node.addEventListener("click", () => {
      nodes.forEach((n) => n.setAttribute("aria-pressed", String(n === node)));
      detail.textContent = descriptions[node.dataset.node ?? ""] ?? "";
    }),
  );
  nodes.forEach((node) => node.setAttribute("aria-pressed", "false"));
})();

/* ---------- live-coding countdown ---------- */

(() => {
  const clock = $<HTMLElement>("#countdown-clock");
  const start = $<HTMLButtonElement>("#countdown-start");
  const reset = $<HTMLButtonElement>("#countdown-reset");
  const minutesInput = $<HTMLInputElement>("#countdown-minutes");

  let remaining = 300;
  let endsAt = 0;
  let handle: number | undefined;

  function render(): void {
    clock.textContent = formatClock(remaining);
    clock.classList.toggle("low", remaining <= 60);
  }

  function stop(): void {
    if (handle !== undefined) window.clearInterval(handle);
    handle = undefined;
    start.textContent = "Start";
  }

  start.addEventListener("click", () => {
    if (handle !== undefined) {
      stop();
      return;
    }
    if (remaining <= 0) return;
    endsAt = performance.now() + remaining * 1000;
    start.textContent = "Pause";
    handle = window.setInterval(() => {
      remaining = Math.max(0, Math.ceil((endsAt - performance.now()) / 1000));
      render();
      if (remaining === 0) stop();
    }, 200);
  });

  function resetTo(): void {
    stop();
    const minutes = Math.min(Math.max(Number(minutesInput.value) || 5, 1), 20);
    remaining = minutes * 60;
    render();
  }
  reset.addEventListener("click", resetTo);
  minutesInput.addEventListener("change", resetTo);
  render();
})();

/* ---------- start ---------- */

window.addEventListener("load", () => qr.start());
goTo(readHash());
