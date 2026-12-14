// `oasdiff breaking` for the OpenAPI documents of released services (§ 8.4 (2)).
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileAt } from "./git.ts";

export const openApiDocument = /^(apps\/[^/]+)\/openapi\/v\d+\.json$/;

/**
 * Compares a changed document with the one in `previousCommit` and returns why
 * the change is not allowed. Only a service of version 1.0.0 or higher there is
 * bound; `next` is undefined when the document was deleted.
 */
export function breakingChange(
  previousCommit: string,
  path: string,
  next: string | undefined,
): string | undefined {
  const service = openApiDocument.exec(path)?.[1];
  const previous = fileAt(previousCommit, path);
  if (service === undefined || previous === undefined || previous === next) return undefined;
  const manifest = fileAt(previousCommit, `${service}/package.json`);
  if (manifest === undefined) return undefined;
  const { version } = JSON.parse(manifest) as { version: string };
  if (Number(version.split(".")[0]) < 1) return undefined;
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
