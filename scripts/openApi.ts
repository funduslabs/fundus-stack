// `oasdiff breaking` for the OpenAPI documents of released services (§ 8.4 (2)) and for the released
// contracts that packages publish for others to implement, such as `packages/server-sdk/openapi/mailService.v1.json`.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileAt } from "./git.ts";

export const openApiDocument =
  /^(?:((?:apps|extensions)\/[^/]+)\/openapi\/v\d+|packages\/[^/]+\/openapi\/[a-z][A-Za-z0-9]*\.v\d+)\.json$/;

/**
 * The released version that binds a document in `previousCommit`: the version of the service of a
 * document in `apps/` or `extensions/`, and the `info.version` of the contract itself for a document in `packages/`,
 * whose version is independent of the package that ships it.
 */
function releasedVersion(previousCommit: string, path: string, previous: string): string | undefined {
  const service = openApiDocument.exec(path)?.[1];
  const manifest = service === undefined ? previous : fileAt(previousCommit, `${service}/package.json`);
  if (manifest === undefined) return undefined;
  const parsed = JSON.parse(manifest) as { version?: string; info?: { version?: string } };
  return service === undefined ? parsed.info?.version : parsed.version;
}

/**
 * Where a document of an earlier commit is among `files`: at its path, or, for a contract that moved to another
 * package, where its file name, which is the name of the contract, is now; undefined when it was deleted.
 */
export function findDocument(files: readonly string[], path: string): string | undefined {
  if (files.includes(path)) return path;
  if (!path.startsWith("packages/")) return undefined;
  return files.find((file) => openApiDocument.test(file) && basename(file) === basename(path));
}

/**
 * Compares a changed document with the one in `previousCommit` and returns why
 * the change is not allowed. Only a service, or a contract of a package, of version 1.0.0
 * or higher there is bound; `next` is undefined when the document was deleted.
 */
export function breakingChange(
  previousCommit: string,
  path: string,
  next: string | undefined,
): string | undefined {
  const previous = fileAt(previousCommit, path);
  if (!openApiDocument.test(path) || previous === undefined || previous === next) return undefined;
  const version = releasedVersion(previousCommit, path, previous);
  if (version === undefined || Number(version.split(".")[0]) < 1) return undefined;
  if (next === undefined) return `${path} of the released version ${version} was deleted.`;

  const directory = mkdtempSync(join(tmpdir(), "oasdiff-"));
  try {
    writeFileSync(join(directory, "previous.json"), previous);
    writeFileSync(join(directory, "next.json"), next);
    const result = spawnSync(
      "oasdiff",
      ["breaking", "--fail-on", "ERR", join(directory, "previous.json"), join(directory, "next.json")],
      { encoding: "utf8" },
    );
    if (result.error) throw result.error;
    if (result.status === 0) return undefined;
    return `${path} breaks the released version ${version}:\n${result.stdout}${result.stderr}`;
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
