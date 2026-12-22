import type { IUrlSourceSummary } from "../interfaces/IUrlSourceSummary.ts";
import { isUrlWithin } from "../services/isUrlWithin.ts";
import { useUrlSources } from "./useUrlSources.ts";

/**
 * The URL source that a URL leads to, for a form whose other fields depend
 * on it, such as a client certificate. A URL below an address of the source
 * leads to it as well.
 *
 * ```ts
 * const isCertificateRequired = useUrlSource(draft.url)?.isClientCertificateRequired ?? false;
 * ```
 * @param url The value of the `UrlField`.
 * @returns The source; `undefined` for any other URL, and until the sources have loaded.
 */
export function useUrlSource(url: string): IUrlSourceSummary | undefined {
  const source = useUrlSources().find(({ addresses, baseUrls }) =>
    [...addresses.map((address) => address.url), ...baseUrls].some((base) => isUrlWithin(url, base)),
  );
  if (source === undefined) return undefined;
  return { title: source.title, isClientCertificateRequired: source.isClientCertificateRequired };
}
