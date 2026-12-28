import { type RefObject, useRef, useState } from "react";
import { createOwnScroll } from "../services/createOwnScroll.ts";
import { useAddressOfSectionInView } from "./useAddressOfSectionInView.ts";
import { useHighlightOfChosenSection } from "./useHighlightOfChosenSection.ts";
import { useScrollToAddressedSection } from "./useScrollToAddressedSection.ts";

/**
 * Keeps the address and the scroll position of a page with settings in
 * step: a link scrolls to its section and points it out, and scrolling changes the address
 * to the section in view.
 *
 * @param path The address of the page without a section.
 * @param slug The section of the address, if any.
 * @returns The ref of the element with the sections (`data-settings-section`).
 */
export function useSettingsScroll(path: string, slug: string | undefined): RefObject<HTMLDivElement | null> {
  const list = useRef<HTMLDivElement>(null);
  const [ownScroll] = useState(createOwnScroll);
  const scroll = { path, slug, list, ownScroll };
  useScrollToAddressedSection(scroll);
  useAddressOfSectionInView(scroll);
  useHighlightOfChosenSection(scroll);
  return list;
}
