import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { ISidebarStackLeaving } from "../interfaces/ISidebarStackLeaving.ts";

/**
 * The level of a `SidebarStack` that slides out once `level` changes, until
 * its animation ends.
 *
 * @param level The level shown.
 * @param children The content of that level.
 * @returns The leaving level, if any, and the function that drops it.
 */
export function useSidebarStackLeaving(
  level: number,
  children: ReactNode,
): readonly [ISidebarStackLeaving | undefined, () => void] {
  const [leaving, setLeaving] = useState<ISidebarStackLeaving>();
  const shown = useRef({ level, children });
  // Before the browser paints the new level: the old one, as last shown, slides out.
  useLayoutEffect(() => {
    const previous = shown.current;
    if (previous.level === level) return;
    setLeaving({
      level: previous.level,
      content: previous.children,
      direction: level > previous.level ? "push" : "pop",
    });
  }, [level]);
  // After the one above, so it still sees the content of the level before.
  useLayoutEffect(() => {
    shown.current = { level, children };
  });
  return [leaving, () => setLeaving(undefined)];
}
