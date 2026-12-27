import type { IResponseError } from "../interfaces/IResponseError.ts";

/** Characters escaped in HTML text. */
const HTML_ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
} as const;

/**
 * The HTML error page of a browser endpoint (the OAuth authorization
 * endpoint's `400`, RFC 6749 §4.1.2.1): the error's detail, escaped,
 * and nothing the request could inject.
 *
 * @param error - The error of the response.
 * @returns The HTML document as text.
 */
export function toErrorPage(error: IResponseError): string {
  const message = error.detail.replace(/[&<>"']/gu, (character) => HTML_ESCAPES[character] ?? character);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Authorization failed</title></head><body><h1>Authorization failed</h1><p>${message}</p></body></html>`;
}
