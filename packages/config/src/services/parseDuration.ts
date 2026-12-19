const DURATION_PATTERN = /^(?:\d+(?:ms|s|m|h|d))+$/;
const PART_PATTERN = /(\d+)(ms|s|m|h|d)/g;

const MILLISECONDS_PER_UNIT: Record<string, number> = {
  ms: 1,
  s: 1000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
} as const;

/**
 * Converts a duration written in `fundus.config.yaml` (`500ms`, `30s`, `10m`,
 * `8h`, `30d`, or combined like `1h30m`) into milliseconds. Returns
 * `undefined` when the text is not a duration.
 *
 * @param text - The duration as written in the file, such as `1h30m`.
 * @returns The duration in milliseconds, or `undefined` when the text is not a duration.
 */
export function parseDuration(text: string): number | undefined {
  if (!DURATION_PATTERN.test(text)) return undefined;
  let total = 0;
  for (const [, amount, unit] of text.matchAll(PART_PATTERN)) {
    total += Number(amount) * (MILLISECONDS_PER_UNIT[unit ?? ""] ?? 0);
  }
  return total;
}
