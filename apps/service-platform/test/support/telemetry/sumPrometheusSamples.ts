const SAMPLE_PATTERN = /^([a-zA-Z_:][\w:]*)(?:\{(.*)\})? (\S+)$/u;
const LABEL_PATTERN = /([a-zA-Z_]\w*)="((?:[^"\\]|\\.)*)"/gu;

/**
 * Adds up the samples of one metric in the Prometheus text format whose
 * labels include all `labels` (other labels may differ).
 */
export function sumPrometheusSamples(
  text: string,
  name: string,
  labels: ReadonlyMap<string, string>,
): number {
  let sum = 0;
  for (const line of text.split("\n")) {
    const [, sampleName, labelText, value] = SAMPLE_PATTERN.exec(line) ?? [];
    if (sampleName !== name || value === undefined) continue;
    const sampleLabels = new Map(
      [...(labelText ?? "").matchAll(LABEL_PATTERN)].map(([, key, labelValue]) => [key, labelValue]),
    );
    if ([...labels].every(([key, expected]) => sampleLabels.get(key) === expected)) sum += Number(value);
  }
  return sum;
}
