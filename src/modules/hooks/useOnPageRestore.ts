"use client";

import { useEffect, useRef } from "react";

/**
 * Runs `callback` when the browser restores this page from the back/forward cache
 * (e.g. the user leaves for Shopify checkout, then presses Back).
 *
 * A restored page keeps its exact previous state, so anything left in a
 * "redirecting…" / "loading…" state must be reset here.
 */
export function useOnPageRestore(callback: () => void) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) callbackRef.current();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);
}
