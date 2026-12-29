import { useState } from "react";
import { readStoredFlag } from "../services/readStoredFlag.ts";
import { writeStoredFlag } from "../services/writeStoredFlag.ts";
import { useHost } from "./useHost.ts";

/**
 * A choice between on and off that this browser remembers for the
 * signed-in user. Without storage it lasts until the page is left.
 *
 * @param name The name of the choice, unique in the console, e.g. `teams.showMembers`.
 * @returns Whether it is on, off at first, and the function that changes it.
 */
export function useStoredFlag(name: string): readonly [boolean, (isOn: boolean) => void] {
  const { session } = useHost();
  const key = `fundus.${name}.${session.principal.id}`;
  const [isOn, setIsOn] = useState(() => {
    const stored = readStoredFlag(key);
    return stored.isOk && stored.value;
  });
  function change(next: boolean): void {
    setIsOn(next);
    writeStoredFlag(key, next);
  }
  return [isOn, change];
}
