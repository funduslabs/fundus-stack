import type { Stats } from "node:fs";
import { stat } from "node:fs/promises";
import { attempt, attemptSync } from "@fundusstack/platform-sdk/core";
import { extname, join, resolve, sep } from "node:path";
import { CONTENT_TYPES } from "../constants/CONTENT_TYPES.ts";
import type { IStaticAnswer } from "../interfaces/IStaticAnswer.ts";
import type { IStaticServerConfig } from "../interfaces/IStaticServerConfig.ts";

/** Headers of every answer. */
const COMMON = { "x-content-type-options": "nosniff" } as const;

/** A part of a path that leaves its folder or is no name, also as `\`. */
const UNSAFE_SEGMENT = /(?:^|\/)\.{1,2}(?:\/|$)|\\|\0/u;

/**
 * What a static server answers to a path: a file of the build other than
 * HTML, with its media type, `ETag` and `Last-Modified` (`304` when the
 * browser has it), below `immutablePrefix` cached for good and else
 * revalidated; a missing file with an extension below `immutablePrefix` is
 * `404`; every other path the app shell `fallback`, never stored, or `404`
 * without one. A path that leaves the directory is `400`, a method other
 * than `GET` and `HEAD` `405`.
 *
 * @param config - The configuration of the server.
 * @param request - The method, the path without its query and `If-None-Match`.
 * @returns The answer.
 */
export async function answerOf(
  config: IStaticServerConfig,
  request: { readonly method: string; readonly path: string; readonly ifNoneMatch: string | undefined },
): Promise<IStaticAnswer> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return { status: 405, headers: { ...COMMON, allow: "GET, HEAD" } };
  }
  const path = attemptSync(() => decodeURIComponent(request.path));
  if (!path.isOk || UNSAFE_SEGMENT.test(path.value)) return { status: 400, headers: COMMON };
  const directory = resolve(config.directory);
  const file = join(directory, path.value);
  const isImmutable = config.immutablePrefix !== undefined && path.value.startsWith(config.immutablePrefix);
  const found = await servedFileOf(directory, file);
  if (found !== undefined) return fileAnswer({ file, found, isImmutable, ifNoneMatch: request.ifNoneMatch });
  if (config.fallback === undefined || (isImmutable && extname(path.value) !== "")) {
    return { status: 404, headers: COMMON };
  }
  return {
    status: 200,
    headers: { ...COMMON, "content-type": CONTENT_TYPES[".html"], "cache-control": "no-store" },
    file: join(directory, config.fallback),
  };
}

/** The stats of a file inside the directory that is served as itself, not HTML; else `undefined`. */
async function servedFileOf(directory: string, file: string): Promise<Stats | undefined> {
  if (!file.startsWith(directory + sep)) return undefined;
  const found = await attempt(() => stat(file));
  return found.isOk && found.value.isFile() && extname(file) !== ".html" ? found.value : undefined;
}

/** The answer with a file of the build, `304` when the browser has this version. */
function fileAnswer(input: {
  readonly file: string;
  readonly found: Stats;
  readonly isImmutable: boolean;
  readonly ifNoneMatch: string | undefined;
}): IStaticAnswer {
  const { found } = input;
  const etag = `"${found.size.toString(16)}-${Math.floor(found.mtimeMs).toString(16)}"`;
  const headers = {
    ...COMMON,
    "content-type": contentTypeOf(input.file),
    "cache-control": input.isImmutable ? "public, max-age=31536000, immutable" : "no-cache",
    etag,
    "last-modified": found.mtime.toUTCString(),
  };
  if (input.ifNoneMatch === etag) return { status: 304, headers };
  return { status: 200, headers: { ...headers, "content-length": String(found.size) }, file: input.file };
}

/** The media type of a file, by its extension. */
function contentTypeOf(file: string): string {
  const types: Readonly<Record<string, string>> = CONTENT_TYPES;
  return types[extname(file).toLowerCase()] ?? "application/octet-stream";
}
