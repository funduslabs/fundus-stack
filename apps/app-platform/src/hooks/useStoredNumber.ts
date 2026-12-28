import { useState } from "react";
import { readStoredNumber } from "../services/readStoredNumber.ts";
import { writeStoredNumber } from "../services/writeStoredNumber.ts";
import { useHost } from "./useHost.ts";

/**
 * A number that this browser remembers for the signed-in user. Without storage it lasts until the page is left.
 *
 * @param name The name of the number, unique in the console, e.g. `drawer.width`.
 * @returns The number, `undefined` at first, and the function that changes it.
 */
export function useStoredNumber(name: string): readonly [number | undefined, (value: number) => void] {
  const { session } = useHost();
  const key = `fundus.${name}.${session.principal.id}`;
  const [value, setValue] = useState(() => {
    const stored = readStoredNumber(key);
    return stored.isOk ? stored.value : undefined;
  });
  function change(next: number): void {
    setValue(next);
    writeStoredNumber(key, next);
  }
  return [value, change];
}
