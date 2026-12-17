import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../constants/JSON_API.ts";

/**
 * The JSON:API document of a `GET`; errors are the `FundusError`s of `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @param path The path of the document.
 * @returns The document.
 */
export async function readJson<TDocument>(fetch: PlatformFetch, path: string): Promise<TDocument> {
  const response = await fetch(path, { headers: { accept: JSON_API } });
  const document: TDocument = await response.json();
  return document;
}
