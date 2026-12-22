import type { ISecretSource } from "../interfaces/ISecretSource.ts";

/**
 * What the events of a source say about it.
 *
 * @param source - The source.
 * @returns The data of the event.
 */
export function sourceEventDataOf(source: ISecretSource): Record<string, unknown> {
  return { secretSourceId: source.id, slug: source.slug };
}
