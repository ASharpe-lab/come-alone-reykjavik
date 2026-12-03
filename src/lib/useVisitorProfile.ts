"use client";

import { useSyncExternalStore } from "react";
import { useDemoCredentials } from "@/components/organisms/VisitorLogin/demoCredentials";
import { isDemoProfile, sampleProfiles, type DemoProfile } from "@/components/organisms/VisitorLogin/demoSession";

const profileChanged = "koma:visitor-profile-changed";

function subscribeToProfile(listener: () => void) {
  window.addEventListener(profileChanged, listener);
  return () => window.removeEventListener(profileChanged, listener);
}

function readProfile(storageKey: string) {
  try {
    return window.sessionStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function parseProfile(snapshot: string | null): DemoProfile | null {
  try {
    const profile: unknown = snapshot ? JSON.parse(snapshot) : null;
    return isDemoProfile(profile) ? profile : null;
  } catch {
    return null;
  }
}

export function useVisitorProfile() {
  const { session, emailInHeader } = useDemoCredentials("visitor");
  const email = session?.profile?.email.trim().toLowerCase();
  // Key profile edits by the original account so contact email changes preserve existing event preferences.
  const scope = email ? `account:${email}` : session ? "demo" : "preview";
  const storageKey = `koma:visitor-profile:${scope}`;
  const snapshot = useSyncExternalStore(subscribeToProfile, () => readProfile(storageKey), () => null);
  const profile = parseProfile(snapshot) ?? session?.profile ?? sampleProfiles.visitor;
  const identity = emailInHeader ? { ...profile, email: emailInHeader } : profile;

  function saveProfile(nextProfile: DemoProfile) {
    window.sessionStorage.setItem(storageKey, JSON.stringify(nextProfile));
    window.dispatchEvent(new Event(profileChanged));
  }

  return { profile: identity, saveProfile };
}
