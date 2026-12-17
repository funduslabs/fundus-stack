import { MODULE_FILE_TYPES } from "../constants/MODULE_FILE_TYPES.ts";

/**
 * The media type the module proxy serves a file with, from its extension:
 * JavaScript, CSS, JSON, fonts and images only. The `Content-Type` of the
 * module's server is never passed on, so no file of a module is ever taken
 * for a page of the tenant's origin.
 *
 * @param path - The path of the file below the module's address.
 * @returns The media type, or `undefined` for a file that is not served.
 */
export function contentTypeOfModuleFile(path: string): string | undefined {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  if (dot <= 0) return undefined;
  const extension = name.slice(dot + 1).toLowerCase();
  const types: Readonly<Record<string, string>> = MODULE_FILE_TYPES;
  return Object.hasOwn(types, extension) ? types[extension] : undefined;
}
