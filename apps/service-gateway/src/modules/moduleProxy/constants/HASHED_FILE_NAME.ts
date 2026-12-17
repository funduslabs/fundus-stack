/**
 * A file name with a content hash: at least eight hexadecimal digits after a
 * `.` or `-`, right before the extension (`123.0a1b2c3d.js`, as Rsbuild and
 * Rspack name the chunks of a build). The entry (`mf-manifest.json`,
 * `remoteEntry.js`) has none.
 */
export const HASHED_FILE_NAME = /[.-][0-9a-f]{8,}\.[a-z0-9]+$/iu;
