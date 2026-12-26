import type * as X509 from "@peculiar/x509";

/**
 * Loads `@peculiar/x509` after the Reflect polyfill it needs. A static
 * import of both is not enough: a bundler may run the polyfill, a CommonJS
 * module, only after the ES modules of x509 and tsyringe, which check for it
 * when they load. Every function of this package that builds certificates
 * loads x509 through this; the runtime keeps both modules once loaded.
 *
 * @returns The module `@peculiar/x509`.
 */
export async function loadX509(): Promise<typeof X509> {
  await import("reflect-metadata");
  return import("@peculiar/x509");
}
