import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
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
});

/**
 * Joins class names and resolves Tailwind conflicts, so a `className` passed
 * by a product always wins over the component's defaults.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
