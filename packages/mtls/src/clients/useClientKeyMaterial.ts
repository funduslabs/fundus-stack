import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IClientCertificate } from "../interfaces/IClientCertificate.ts";

/**
 * The private key of every client certificate of this package as PEM,
 * kept outside the certificate object so that it can be logged or
 * serialised without revealing the key.
 */
export const useClientKeyMaterial: IMemoized<WeakMap<IClientCertificate, string>> = memoize(
  () => new WeakMap(),
);
