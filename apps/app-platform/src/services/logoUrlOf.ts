/**
 * The logo as the source of an image. Always a PNG: whatever the answer
 * holds, the browser reads it as nothing else.
 *
 * @param image The logo in base64, `null` or `undefined` without one.
 * @returns The data URL, or `undefined` without a logo.
 */
export function logoUrlOf(image: string | null | undefined): string | undefined {
  return typeof image === "string" ? `data:image/png;base64,${image}` : undefined;
}
