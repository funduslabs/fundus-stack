import type { ICachedModuleFile } from "../../../interfaces/ICachedModuleFile.ts";
import { CACHE_CONTROL } from "../constants/CACHE_CONTROL.ts";
import { MODULE_FILE_HEADERS } from "../constants/MODULE_FILE_HEADERS.ts";

/**
 * The answer with a file of the cache, which has a content hash in its name.
 *
 * @param file - The cached file.
 * @param input - The method and the media type of the file.
 * @returns The answer.
 */
export function answerOfCachedFile(
  file: ICachedModuleFile,
  input: { readonly method: string; readonly contentType: string },
): Response {
  return new Response(input.method === "HEAD" ? null : file.body, {
    status: 200,
    headers: {
      ...MODULE_FILE_HEADERS,
      "content-type": input.contentType,
      "cache-control": CACHE_CONTROL.hashed,
      "content-length": String(file.body.byteLength),
      ...(file.etag === undefined ? {} : { etag: file.etag }),
    },
  });
}
