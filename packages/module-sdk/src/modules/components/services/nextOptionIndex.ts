import type { IComboboxOption } from "../interfaces/IComboboxOption.ts";

/**
 * The next option that can be chosen, going around at the ends.
 *
 * @param options The options shown.
 * @param from The index to start at, itself not considered first.
 * @param step `1` for the next, `-1` for the previous one.
 * @returns Its index, or `-1` when no option can be chosen.
 */
export function nextOptionIndex(options: readonly IComboboxOption[], from: number, step: 1 | -1): number {
  const count = options.length;
  const candidates = options.map((_, offset) => (from + step * (offset + 1) + count * 2) % count);
  return candidates.find((index) => options[index]?.disabled !== true) ?? -1;
}
