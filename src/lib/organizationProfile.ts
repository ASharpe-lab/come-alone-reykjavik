"use client";

import { useSyncExternalStore } from "react";
import { useDemoCredentials } from "@/components/organisms/VisitorLogin/demoCredentials";
import { getDemoSession, sampleProfiles, subscribeToDemoSession } from "@/components/organisms/VisitorLogin/demoSession";

export type OrganizationProfile = {
  name: string;
  contactName: string;
  contactEmail: string;
  website: string;
  location: string;
  description: string;
};

const defaultProfile: OrganizationProfile = {
  name: sampleProfiles.organizer.username,
  contactName: "",
  contactEmail: sampleProfiles.organizer.email,
  website: "",
  location: "",
  description: "",
};

const profileChanged = "koma:organization-profile-changed";
export const defaultOrganizerKey = "koma-organization-profile";

function subscribeToProfiles(listener: () => void) {
  window.addEventListener(profileChanged, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(profileChanged, listener);
    window.removeEventListener("storage", listener);
  };
}

function readStoredValue(storageKey: string) {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function profileFromStorage(snapshot: string | null, defaults: OrganizationProfile): OrganizationProfile | null {
  if (!snapshot) return null;

  try {
    const stored: Partial<OrganizationProfile> | null = JSON.parse(snapshot);
    const name = typeof stored?.name === "string" ? stored.name.trim() : "";
    if (!name) return null;

    const value = (field: keyof OrganizationProfile) => {
      const candidate = stored?.[field];
      return typeof candidate === "string" ? candidate : defaults[field];
    };
    return {
      name,
      contactName: value("contactName"),
      contactEmail: value("contactEmail"),
      website: value("website"),
      location: value("location"),
      description: value("description"),
    };
  } catch {
    return null;
  }
}

function useOrganizerSession() {
  return useSyncExternalStore(subscribeToDemoSession, () => getDemoSession("organizer"), () => null);
}

function organizerAccountKey(accountEmail?: string) {
  const email = accountEmail?.trim().toLowerCase();
  return email ? `${defaultOrganizerKey}:${email}` : defaultOrganizerKey;
}

export function useOrganizerAccountKey() {
  const session = useOrganizerSession();
  return organizerAccountKey(session?.profile?.email);
}

export function useOrganizationProfile() {
  const session = useOrganizerSession();
  const accountEmail = session?.profile?.email;
  const storageKey = organizerAccountKey(accountEmail);
  const snapshot = useSyncExternalStore(subscribeToProfiles, () => readStoredValue(storageKey), () => null);
  const defaults = { ...defaultProfile, contactEmail: accountEmail ?? defaultProfile.contactEmail };
  const savedProfile = profileFromStorage(snapshot, defaults);
  const profile = savedProfile ?? defaults;
  return { storageKey, profile, signedIn: Boolean(session), hasSavedProfile: savedProfile !== null };
}

export function useOrganizerIdentity() {
  const { storageKey, profile, signedIn } = useOrganizationProfile();
  const { emailInHeader } = useDemoCredentials("organizer");
  const emailKey = `koma-organizer-email:${storageKey}`;
  const savedEmail = useSyncExternalStore(subscribeToProfiles, () => readStoredValue(emailKey), () => null);
  const identity = { username: profile.name, email: emailInHeader ?? savedEmail ?? profile.contactEmail };
  return { identity, signedIn };
}

export function saveOrganizationProfile(storageKey: string, profile: OrganizationProfile) {
  window.localStorage.setItem(storageKey, JSON.stringify(profile));
  window.dispatchEvent(new Event(profileChanged));
}
