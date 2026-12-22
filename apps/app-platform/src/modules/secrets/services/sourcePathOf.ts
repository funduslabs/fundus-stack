import { SECRET_SOURCES_PATH } from "../../../constants/SECRET_SOURCES_PATH.ts";

/**
 * The path of the page of a secret source.
 *
 * @param id The id of the source.
 * @returns The path.
 */
export function sourcePathOf(id: string): string {
  return `${SECRET_SOURCES_PATH}/${encodeURIComponent(id)}`;
}
