import { useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { SCROLLED_HERE } from "../constants/SCROLLED_HERE.ts";
import type { ISettingsScroll } from "../interfaces/ISettingsScroll.ts";
import { highlightSection } from "../services/highlightSection.ts";
import { onceStill } from "../services/onceStill.ts";
import { sectionElementOf } from "../services/sectionElementOf.ts";
import { scrollingBodyOf } from "../services/scrollingBodyOf.ts";

/**
 * Points out a section of the settings for a moment once the page has
 * scrolled to it after a click on its link: on a page that fits the
 * window nothing else would show what was chosen.
 *
 * @param scroll See {@link ISettingsScroll}.
 */
export function useHighlightOfChosenSection({ slug, list }: ISettingsScroll): void {
  const navigate = useNavigate();
  const isMounted = useRef(false);
  const state = useLocation({ select: (location) => location.state });
  useEffect(() => {
    const isFirst = !isMounted.current;
    isMounted.current = true;
    const section = list.current && sectionElementOf(list.current, slug);
    const body = section && scrollingBodyOf(section);
    if (isFirst || !section || !body || "isScrolledHere" in state) return undefined;
    return onceStill(body, () => {
      highlightSection(section);
      // Marks the address as reached: only then another click on the same link is a new navigation.
      void navigate({
        to: ".",
        replace: true,
        resetScroll: false,
        state: (previous) => ({ ...previous, ...SCROLLED_HERE }),
      });
    });
  }, [state, slug, list, navigate]);
}
