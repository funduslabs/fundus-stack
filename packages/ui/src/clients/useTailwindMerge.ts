import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { extendTailwindMerge } from "tailwind-merge";

/** Tailwind's class merge, taught the shadow utilities of the kit's theme. */
export const useTailwindMerge: IMemoized<(...classLists: string[]) => string> = memoize(() =>
  extendTailwindMerge({
    extend: {
      theme: {
        shadow: [
          "raised",
          "pressed",
          "sunken",
          "accent",
          "accent-pressed",
          "card",
          "popover",
          "dialog",
          "selected",
        ],
      },
    },
  }),
);
