export type AccountRole = "visitor" | "organizer";

export type DemoProfile = { username: string; email: string };
type DemoSession = { profile: DemoProfile | null };

export const sampleProfiles: Record<AccountRole, DemoProfile> = {
  visitor: { username: "Anna Smith", email: "anna@example.com" },
  organizer: { username: "Leir Studio", email: "leirstudio@example.com" },
};

const sessions: Partial<Record<AccountRole, DemoSession | null>> = {};
const listeners = new Set<() => void>();
const activeRoleKey = "koma-last-signed-in-role";
let activeRole: AccountRole | null | undefined;

export function isDemoProfile(value: unknown): value is DemoProfile {
  return (
    typeof value === "object" && value !== null &&
    "username" in value && typeof value.username === "string" && value.username.trim().length > 0 &&
    "email" in value && typeof value.email === "string"
  );
}

export function subscribeToDemoSession(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getDemoSession(role: AccountRole) {
  if (sessions[role] === undefined) {
    try {
      const value = window.sessionStorage.getItem(`koma-${role}-demo-session`);
      if (value === "active") {
        sessions[role] = { profile: null };
      } else {
        const profile: unknown = value ? JSON.parse(value) : null;
        sessions[role] = isDemoProfile(profile) ? { profile } : null;
      }
    } catch {
      sessions[role] = null;
    }
  }
  return sessions[role];
}

export function getActiveDemoRole(): AccountRole | null {
  if (activeRole === undefined) {
    try {
      const storedRole = window.sessionStorage.getItem(activeRoleKey);
      activeRole = storedRole === "organizer" || storedRole === "visitor" ? storedRole : null;
    } catch {
      activeRole = null;
    }
  }

  if (activeRole && getDemoSession(activeRole)) return activeRole;
  if (getDemoSession("visitor")) return "visitor";
  return getDemoSession("organizer") ? "organizer" : null;
}

function rememberActiveRole(role: AccountRole) {
  activeRole = role;
  try {
    window.sessionStorage.setItem(activeRoleKey, role);
  } catch {
    // The current page still has the selected role in memory.
  }
}

function notifySessionListeners() {
  for (const listener of listeners) listener();
}

export function selectActiveDemoRole(role: AccountRole) {
  if (!getDemoSession(role) || getActiveDemoRole() === role) return;

  rememberActiveRole(role);
  notifySessionListeners();
}

export function setDemoSession(role: AccountRole, session: DemoSession | null) {
  sessions[role] = session;
  const key = `koma-${role}-demo-session`;

  try {
    if (session) {
      window.sessionStorage.setItem(key, session.profile ? JSON.stringify(session.profile) : "active");
    } else {
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // Keep the demo usable when browser storage is unavailable.
  }

  if (session) rememberActiveRole(role);
  notifySessionListeners();
}
