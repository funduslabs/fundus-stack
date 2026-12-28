import { useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { SCROLLED_HERE } from "../constants/SCROLLED_HERE.ts";
import type { ISettingsScroll } from "../interfaces/ISettingsScroll.ts";
import { sectionInViewOf } from "../services/sectionInViewOf.ts";
import { scrollingBodyOf } from "../services/scrollingBodyOf.ts";

/**
 * Replaces the address by the one of the section in view while the user
 * scrolls, without a new entry in the history.
 *
 * @param scroll See {@link ISettingsScroll}.
 */
export function useAddressOfSectionInView({ path, slug, list, ownScroll }: ISettingsScroll): void {
  const navigate = useNavigate();
  const isScrolledHere = useLocation({ select: ({ state }) => "isScrolledHere" in state });
  useEffect(() => {
    const element = list.current;
    const body = element && scrollingBodyOf(element);
    if (!element || !body) return undefined;
    const handleScroll = (): void => {
      if (ownScroll.takesEvent()) return;
      const inView = sectionInViewOf(element, body);
      // Marked even for the same section: only then a click on its link scrolls back to its start.
      if (inView === slug && isScrolledHere) return;
      void navigate({
        to: inView === undefined ? path : `${path}/${inView}`,
        replace: true,
        resetScroll: false,
        state: (previous) => ({ ...previous, ...SCROLLED_HERE }),
      });
    };
    body.addEventListener("scroll", handleScroll, { passive: true });
    return () => body.removeEventListener("scroll", handleScroll);
  }, [path, slug, isScrolledHere, list, ownScroll, navigate]);
}
