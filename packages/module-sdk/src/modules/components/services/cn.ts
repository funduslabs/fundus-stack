import { type ClassValue, clsx } from "clsx";
import { useTailwindMerge } from "../clients/useTailwindMerge.ts";

/**
 * Joins class names and resolves Tailwind conflicts, so a `className` passed
 * by a product always wins over the component's defaults.
 *
 * @param inputs Class names, arrays and objects of conditional classes, as `clsx` takes them.
 * @returns The merged class names.
 */
export function cn(...inputs: readonly ClassValue[]): string {
  return useTailwindMerge()(clsx(inputs));
}
