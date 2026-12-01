import type { PastDateInput } from "../interfaces/PastDateInput.ts";

/**
 * The first date of an operator's license request that does not lie in
 * the future (`trialEndsAt`, `endsAt`), or `undefined`.
 */
export function pastDateOf(input: PastDateInput): "trialEndsAt" | "endsAt" | undefined {
  const names = ["trialEndsAt", "endsAt"] as const;
  return names.find((name) => {
    const value = input.dates[name];
    return typeof value === "string" && new Date(value).getTime() <= input.now.getTime();
  });
}
