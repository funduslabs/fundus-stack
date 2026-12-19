/** A release version: `<major>.<minor>.<patch>`, without prerelease or build metadata. */
const VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/u;

/** `<major>.x` or `^<major>.<minor>`. */
const RANGE_PATTERN = /^(?:([1-9]\d*)\.x|\^(0|[1-9]\d*)\.(0|[1-9]\d*))$/u;

/**
 * Whether a version satisfies a range of the manifest,
 * as `requiredPlatformVersion` or the `targetVersion` of a slot fill:
 * `<major>.x` matches every version of that major (from 1);
 * `^<major>.<minor>` matches that major from that minor on, and for major
 * 0 that minor alone, as npm semver reads it. A prerelease version, or a
 * range or version of another form, never matches.
 *
 * @param range - The range of the manifest, `<major>.x` or `^<major>.<minor>`.
 * @param version - The release version to test, `<major>.<minor>.<patch>`.
 * @returns `true` when the version lies in the range, `false` otherwise, also for a malformed range or version.
 */
export function satisfiesVersionRange(range: string, version: string): boolean {
  const parsedVersion = VERSION_PATTERN.exec(version);
  const parsedRange = RANGE_PATTERN.exec(range);
  if (parsedVersion === null || parsedRange === null) return false;
  const [, major = "", minor = ""] = parsedVersion;
  const [, wholeMajor, caretMajor = "", caretMinor = ""] = parsedRange;
  if (wholeMajor !== undefined) return major === wholeMajor;
  if (major !== caretMajor) return false;
  return major === "0" ? minor === caretMinor : Number(minor) >= Number(caretMinor);
}
