import { useEffect, useState } from "react";
import { SECRET_SEARCH_DELAY_MS } from "../constants/SECRET_SEARCH_DELAY_MS.ts";

/**
 * A text the user types, once they stop for a moment, so that not every key sends a search.
 *
 * @param text The text as it is typed.
 * @returns The text as it was when the user last stopped.
 */
export function useDelayedText(text: string): string {
  const [delayed, setDelayed] = useState(text);
  useEffect(() => {
    const timeout = setTimeout(() => setDelayed(text), SECRET_SEARCH_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [text]);
  return delayed;
}
