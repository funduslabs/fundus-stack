import { useState } from "react";

/**
 * Whether something has been the case since the component mounted, such as
 * that the user was on a page.
 *
 * @param isNow Whether it is the case now.
 * @returns `true` from the first time on.
 */
export function useHasBeen(isNow: boolean): boolean {
  const [hasBeen, setHasBeen] = useState(isNow);
  if (isNow && !hasBeen) setHasBeen(true);
  return hasBeen || isNow;
}
