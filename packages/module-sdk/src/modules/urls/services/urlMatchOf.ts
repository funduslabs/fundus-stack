import type { IUrlMatch } from "../interfaces/IUrlMatch.ts";
import type { IUrlSource } from "../interfaces/IUrlSource.ts";
import { comparableUrlOf } from "./comparableUrlOf.ts";
import { isUrlWithin } from "./isUrlWithin.ts";

/**
 * Recognises the source a URL comes from: the one with an address that has
 * this URL, else the one it belongs to without an address. A URL below an
 * address still leads to its target, so it is a custom URL.
 *
 * @param url The URL.
 * @param sources The sources, the preferred one first.
 * @returns The source and its address; `undefined` for a custom URL.
 */
export function urlMatchOf(url: string, sources: readonly IUrlSource[]): IUrlMatch | undefined {
  const wanted = comparableUrlOf(url);
  if (wanted === undefined) return undefined;
  for (const source of sources) {
    const address = source.addresses.find((candidate) => comparableUrlOf(candidate.url) === wanted);
    if (address !== undefined) return { source, address };
  }
  if (sources.some(({ addresses }) => addresses.some((address) => isUrlWithin(url, address.url)))) {
    return undefined;
  }
  const owner = sources.find(({ baseUrls }) => baseUrls.some((base) => isUrlWithin(url, base)));
  return owner === undefined ? undefined : { source: owner, address: undefined };
}
