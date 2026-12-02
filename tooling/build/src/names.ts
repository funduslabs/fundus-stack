/** Slug of a product: kebab-case (ADR G-0016 §1). */
const SLUG_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/** Semver of a product release, without prerelease or build metadata (ADR G-0016 §6). */
const RELEASE_VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

/** Reserved for the platform as slug, namespace and event prefix. */
const PLATFORM_SLUG = "platform";

/** Module Federation name of the host `module-platform`. */
export const HOST_NAME = "fundus_platform";

/** The only expose of the module contract besides slot fills (ADR G-0016 §3.4). */
export const ROUTES_EXPOSE = "./routes";

/** The manifest-based remote entry the platform reads (ADR G-0016 §3.1). */
export const REMOTE_MANIFEST_FILE = "mf-manifest.json";

export function assertProductSlug(slug: string): void {
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`Invalid product slug "${slug}": expected kebab-case such as "mcp-gateway".`);
  }
  if (slug === PLATFORM_SLUG) {
    throw new Error(`The slug "${PLATFORM_SLUG}" is reserved for the platform.`);
  }
}

export function assertReleaseVersion(version: string): void {
  if (!RELEASE_VERSION_PATTERN.test(version)) {
    throw new Error(
      `Invalid product version "${version}": expected semver without prerelease such as "1.4.0".`,
    );
  }
}

/** The namespace of a product: its slug with `-` replaced by `_`. */
export function productNamespace(slug: string): string {
  assertProductSlug(slug);
  return slug.replaceAll("-", "_");
}

/** The Module Federation name of `module-<slug>`: `fundus_<namespace>`. */
export function remoteName(slug: string): string {
  return `fundus_${productNamespace(slug)}`;
}

/**
 * Path on the tenant origin below which the platform serves a module's build:
 * `/_modules/<slug>/<version>/` (ADR G-0016 §3.3). Every chunk resolves under it.
 */
export function modulePublicPath(slug: string, version: string): string {
  assertProductSlug(slug);
  assertReleaseVersion(version);
  return `/_modules/${slug}/${version}/`;
}
