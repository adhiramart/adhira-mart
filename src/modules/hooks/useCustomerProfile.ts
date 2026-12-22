"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { hasSignedInFlag } from "@/lib/auth-flag";

export interface CustomerProfile {
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  email: string | null;
}

interface StoredProfile {
  profile: CustomerProfile;
  savedAt: number;
}

const STORAGE_KEY = "adhira_customer_profile";
/** Re-check the name with Shopify at most this often (it rarely changes). */
const REFRESH_AFTER_MS = 30 * 60 * 1000;

/** Snapshot values: signed out, signed in but name not loaded yet, or the stored JSON. */
const SIGNED_OUT = "";
const PENDING = "pending";

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep tabs in sync (sign-in / sign-out in another tab)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage blocked (private mode, etc.)
  }
}

function getSnapshot(): string {
  if (!hasSignedInFlag()) return SIGNED_OUT;
  return readStorage() ?? PENDING;
}

// The server never knows who is signed in (pages are cached), so it renders "Sign In"
const getServerSnapshot = () => SIGNED_OUT;

function parseStored(raw: string | null): StoredProfile | null {
  if (!raw || raw === PENDING) return null;
  try {
    const parsed = JSON.parse(raw) as StoredProfile;
    return parsed?.profile ? parsed : null;
  } catch {
    return null;
  }
}

/** Forget the cached name (call on sign-out). */
export function clearCustomerProfile() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  notify();
}

const firstChar = (value: string) => Array.from(value)[0] ?? "";

/** "Adhira Menariya" → "AM"; falls back to the display name, then the email's first letter. */
export function getInitials(profile: CustomerProfile | null): string {
  if (!profile) return "";
  const first = profile.firstName?.trim() || "";
  const last = profile.lastName?.trim() || "";
  if (first || last) return (firstChar(first) + firstChar(last)).toUpperCase();

  const display = profile.displayName?.trim() || "";
  if (display && !display.includes("@")) {
    const words = display.split(/\s+/);
    return (firstChar(words[0]) + (words.length > 1 ? firstChar(words[words.length - 1]) : "")).toUpperCase();
  }

  return firstChar(profile.email?.trim() || "").toUpperCase();
}

/** Full name for display, falling back to the display name or email. */
export function getProfileName(profile: CustomerProfile | null): string {
  if (!profile) return "";
  const fullName = [profile.firstName, profile.lastName].map((part) => part?.trim()).filter(Boolean).join(" ");
  return fullName || profile.displayName?.trim() || profile.email || "";
}

/**
 * Who is signed in, for the header. Uses the readable sign-in hint cookie plus a
 * cached copy of the customer's name, and refreshes the name from /api/auth/me
 * when it's missing or older than 30 minutes.
 */
export function useCustomerProfile() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (!hasSignedInFlag()) {
      // Signed out (or the session expired): don't keep someone's name around
      if (readStorage() !== null) clearCustomerProfile();
      return;
    }

    const stored = parseStored(readStorage());
    if (stored && Date.now() - stored.savedAt < REFRESH_AFTER_MS) return;

    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { signedIn?: boolean; customer?: CustomerProfile } | null) => {
        if (cancelled || !data) return;
        if (data.signedIn && data.customer) {
          const value: StoredProfile = { profile: data.customer, savedAt: Date.now() };
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
          } catch {
            /* ignore */
          }
          notify();
        } else if (data.signedIn === false) {
          // The server also cleared the hint cookie
          clearCustomerProfile();
        }
      })
      .catch(() => {
        /* network error: keep showing what we have */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return useMemo(() => {
    const isSignedIn = snapshot !== SIGNED_OUT;
    const profile = parseStored(snapshot)?.profile ?? null;
    return { isSignedIn, profile };
  }, [snapshot]);
}
