/**
 * The Module Federation name of a module: `fundus_` and its slug with `-`
 * replaced by `_`, as the build preset of `@fundusstack/module-sdk/build` names it.
 *
 * @param slug The slug of the module.
 * @returns The name of its remote.
 */
export function remoteNameOf(slug: string): string {
  return `fundus_${slug.replaceAll("-", "_")}`;
}
