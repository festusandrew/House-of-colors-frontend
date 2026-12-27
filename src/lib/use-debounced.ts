"use client";

import { useEffect, useState } from "react";

/** The value once it has stopped changing for a moment, so typing does not send a request for every letter. */
export function useDebounced<T>(value: T, wait = 250) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), wait);
    return () => clearTimeout(timer);
  }, [value, wait]);
  return settled;
}
