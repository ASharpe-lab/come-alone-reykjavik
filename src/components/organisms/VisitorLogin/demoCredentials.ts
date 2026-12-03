"use client";

import { useSyncExternalStore } from "react";
import { getDemoSession, isDemoProfile, sampleProfiles, subscribeToDemoSession, type AccountRole, type DemoProfile } from "./demoSession";

export const demoLoginEmail = "you@example.com";
export const demoLoginPassword = "koma-demo";

const credentialsPrefix = "koma:demo-credentials:";
const credentialsChanged = "koma:demo-credentials-changed";

type PasswordDigest = { salt: string; hash: string };
type DemoCredentials = {
  profile: DemoProfile | null;
  email: string;
  password: PasswordDigest;
  showEmailInHeader: boolean;
};

export class DemoCredentialsError extends Error {}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function credentialKey(role: AccountRole, profile: DemoProfile | null) {
  const scope = profile ? `account:${encodeURIComponent(normalizeEmail(profile.email))}` : "demo";
  return `${credentialsPrefix}${role}:${scope}`;
}

function readCredentialSnapshot(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parseCredentials(snapshot: string | null): DemoCredentials | null {
  if (!snapshot) return null;
  try {
    const stored: Partial<DemoCredentials> | null = JSON.parse(snapshot);
    if (
      !stored || (stored.profile !== null && !isDemoProfile(stored.profile)) ||
      typeof stored.email !== "string" || !stored.email ||
      typeof stored.password?.salt !== "string" || typeof stored.password.hash !== "string"
    ) return null;

    return { ...stored, profile: stored.profile, email: stored.email, password: stored.password, showEmailInHeader: stored.showEmailInHeader === true };
  } catch {
    return null;
  }
}

function findCredentials(role: AccountRole, email: string) {
  try {
    const storage = window.localStorage;
    const prefix = `${credentialsPrefix}${role}:`;
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (!key?.startsWith(prefix)) continue;
      const record = parseCredentials(storage.getItem(key));
      if (record && normalizeEmail(record.email) === email) return { key, record };
    }
  } catch {
    // The preset demo still works when browser storage is unavailable.
  }
  return null;
}

function subscribeToCredentials(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key.startsWith(credentialsPrefix)) listener();
  }

  window.addEventListener(credentialsChanged, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(credentialsChanged, listener);
    window.removeEventListener("storage", onStorage);
  };
}

function saveCredentials(key: string, credentials: DemoCredentials) {
  window.localStorage.setItem(key, JSON.stringify(credentials));
  window.dispatchEvent(new Event(credentialsChanged));
}

function isPresetEmail(role: AccountRole, email: string) {
  return email === demoLoginEmail || email === normalizeEmail(sampleProfiles[role].email);
}

function verifyAvailableEmail(role: AccountRole, email: string, profile: DemoProfile | null) {
  const normalized = normalizeEmail(email);
  const existing = findCredentials(role, normalized);
  if ((profile && isPresetEmail(role, normalized)) || (existing && existing.key !== credentialKey(role, profile))) {
    throw new DemoCredentialsError("That email is already in use for this role.");
  }
}

async function passwordHash(password: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 600_000, salt }, key, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

async function createPasswordDigest(password: string): Promise<PasswordDigest> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { salt: btoa(String.fromCharCode(...salt)), hash: await passwordHash(password, salt) };
}

async function matchesPassword(password: string, digest: PasswordDigest) {
  const salt = Uint8Array.from(atob(digest.salt), (character) => character.charCodeAt(0));
  return await passwordHash(password, salt) === digest.hash;
}

export function useDemoCredentials(role: AccountRole) {
  const session = useSyncExternalStore(subscribeToDemoSession, () => getDemoSession(role), () => null);
  const snapshot = useSyncExternalStore(
    subscribeToCredentials,
    () => session ? readCredentialSnapshot(credentialKey(role, session.profile)) : null,
    () => null,
  );
  const saved = parseCredentials(snapshot);
  return {
    session,
    email: saved?.email ?? session?.profile?.email ?? sampleProfiles[role].email,
    emailInHeader: saved?.showEmailInHeader ? saved.email : undefined,
    hasPassword: Boolean(saved || session?.profile === null),
  };
}

export function usePresetDemoCredentials(role: AccountRole) {
  return useSyncExternalStore(subscribeToCredentials, () => readCredentialSnapshot(credentialKey(role, null)) === null, () => true);
}

export async function authenticateDemoAccount(role: AccountRole, email: string, password: string) {
  const normalized = normalizeEmail(email);
  const presetSnapshot = readCredentialSnapshot(credentialKey(role, null));
  const preset = parseCredentials(presetSnapshot);
  const savedAlias = normalized === demoLoginEmail && preset && !preset.showEmailInHeader ? preset : null;
  const existing = findCredentials(role, normalized)?.record ?? savedAlias;
  if (existing) {
    return await matchesPassword(password, existing.password) ? { profile: existing.profile } : null;
  }

  if (presetSnapshot === null && isPresetEmail(role, normalized) && password === demoLoginPassword) {
    return { profile: null };
  }
  return null;
}

export async function registerDemoAccount(role: AccountRole, profile: DemoProfile, password: string) {
  const key = credentialKey(role, profile);
  const digest = await createPasswordDigest(password);
  if (readCredentialSnapshot(key) !== null) throw new DemoCredentialsError("An account already uses that email for this role.");
  verifyAvailableEmail(role, profile.email, profile);
  saveCredentials(key, { profile, email: profile.email, password: digest, showEmailInHeader: false });
}

export async function updateDemoCredentials(role: AccountRole, email: string, currentPassword: string, newPassword: string) {
  const session = getDemoSession(role);
  if (!session) throw new DemoCredentialsError("Log in to change your sign-in details.");

  const key = credentialKey(role, session.profile);
  const snapshot = readCredentialSnapshot(key);
  const existing = parseCredentials(snapshot);
  if (snapshot && !existing) throw new DemoCredentialsError("Your saved sign-in details could not be read.");

  if (existing) {
    if (!await matchesPassword(currentPassword, existing.password)) throw new DemoCredentialsError("Enter your current password.");
  } else if (!session.profile && currentPassword !== demoLoginPassword) {
    throw new DemoCredentialsError("Enter your current password.");
  } else if (session.profile && !newPassword) {
    throw new DemoCredentialsError("Set a new password to save your sign-in details.");
  }

  const password = newPassword ? await createPasswordDigest(newPassword) : existing?.password ?? await createPasswordDigest(currentPassword);
  if (getDemoSession(role) !== session || readCredentialSnapshot(key) !== snapshot) {
    throw new DemoCredentialsError("Your account settings changed. Reopen settings and try again.");
  }

  verifyAvailableEmail(role, email, session.profile);
  const previousEmail = existing?.email ?? session.profile?.email ?? sampleProfiles[role].email;
  saveCredentials(key, {
    profile: session.profile,
    email,
    password,
    showEmailInHeader: existing?.showEmailInHeader === true || normalizeEmail(email) !== normalizeEmail(previousEmail),
  });
}
