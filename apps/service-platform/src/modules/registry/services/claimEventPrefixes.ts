import type { ProductManifest } from "../../../shared/products/index.ts";
import type { EventPrefixClaims } from "../interfaces/EventPrefixClaims.ts";
import type { ManifestReading } from "../interfaces/ManifestReading.ts";

/**
 * Keeps every event prefix with one product (ADR G-0014 §3, G-0016
 * §6.1.3). A configured product holds the prefix of its last accepted
 * manifest, also while it is `unreachable` or `incompatible`, and cannot
 * change it while it is listed; a product leaves the configuration and
 * its prefix is free (`deleteUnlistedProducts`). A manifest just read
 * that claims a prefix another product holds, or claimed earlier in this
 * refresh, makes its product `incompatible`, so the product listed first
 * wins. A stored manifest whose prefix another product listed earlier
 * holds is dropped.
 */
export function claimEventPrefixes(input: EventPrefixClaims): EventPrefixClaims {
  const holders = new Map<string, string>();
  const stored = new Map<string, ProductManifest>();
  for (const slug of input.slugs) {
    const manifest = input.stored.get(slug);
    if (manifest === undefined) continue;
    const { eventPrefix } = manifest;
    if (eventPrefix !== undefined) {
      if (holders.has(eventPrefix)) continue;
      holders.set(eventPrefix, slug);
    }
    stored.set(slug, manifest);
  }
  const readings = input.readings.map((reading, index): ManifestReading => {
    const slug = input.slugs[index] ?? "";
    const prefix = reading.manifest?.eventPrefix;
    if (prefix === undefined) return reading;
    const held = input.stored.get(slug)?.eventPrefix;
    if (held !== undefined && held !== prefix && stored.has(slug)) {
      return {
        status: "incompatible",
        reason: `the event prefix cannot change from ${held} to ${prefix} while the product is listed`,
      };
    }
    const holder = holders.get(prefix);
    if (holder !== undefined && holder !== slug) {
      return { status: "incompatible", reason: `the event prefix ${prefix} is held by ${holder}` };
    }
    holders.set(prefix, slug);
    return reading;
  });
  return { slugs: input.slugs, readings, stored };
}
