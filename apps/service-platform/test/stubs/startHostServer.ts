import { readFile, stat } from "node:fs/promises";
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize, sep } from "node:path";
import { closeServer } from "./closeServer.ts";

/** The media types of the host's files, by extension. */
const CONTENT_TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

/**
 * Starts the image of `app-platform` as the tests need it: a plain HTTP
 * server on 127.0.0.1 that serves the build of the host (`directory`) with
 * the rules of its `Caddyfile`. A file other than HTML is served, below
 * `/static/` cached for good; a missing file with an extension below
 * `/static/` is `404`; every other path is `index.html`, never stored. It
 * sets no Content Security Policy: the gateway does.
 *
 * @param directory - The build of `app-platform`.
 * @returns Its URL and how to stop it.
 */
export async function startHostServer(
  directory: string,
): Promise<{ readonly url: string; readonly stop: () => Promise<void> }> {
  const server = createServer((request, response) => {
    void answer(directory, new URL(request.url ?? "/", "http://host").pathname, response);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    stop: () => closeServer(server),
  };
}

/** Answers one path as the `Caddyfile` of `app-platform` does. */
async function answer(directory: string, path: string, response: ServerResponse): Promise<void> {
  const file = normalize(join(directory, path));
  const isInside = file.startsWith(directory + sep);
  const isFile = isInside && (await stat(file).catch(() => undefined))?.isFile() === true;
  if (isFile && extname(file) !== ".html") {
    response.writeHead(200, {
      "content-type": CONTENT_TYPES[extname(file)] ?? "application/octet-stream",
      "cache-control": path.startsWith("/static/") ? "public, max-age=31536000, immutable" : "no-cache",
      "x-content-type-options": "nosniff",
    });
    response.end(await readFile(file));
    return;
  }
  if (/^\/static\/.*\.[^/]*$/u.test(path)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  response.end(await readFile(join(directory, "index.html")));
}
