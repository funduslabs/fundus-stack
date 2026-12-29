/**
 * What points out a section of the settings after a click on its link: the
 * section grows for a moment, by so little that it stays clear of the edge
 * of the page, and its background (its `before`, see
 * `SETTINGS_SECTION_CLASSES`) shows and fades.
 */
export const SECTION_HIGHLIGHT = {
  growth: {
    keyframes: [{ transform: "scale(1)" }, { transform: "scale(1.01)" }, { transform: "scale(1)" }],
    options: { duration: 450, easing: "ease-in-out" },
  },
  background: {
    keyframes: [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }],
    options: { duration: 1200, easing: "ease-out", pseudoElement: "::before" },
  },
} as const;
