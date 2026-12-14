// gitleaks over the working tree (04 Continuous integration § 4.2 (1)): every
// file git does not ignore, so dependencies, builds and local .env files stay out.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { git, gitList } from "./git.ts";

process.chdir(git("rev-parse", "--show-toplevel").trim());

const directory = mkdtempSync(join(tmpdir(), "gitleaks-"));
let status: number | null;
try {
  for (const path of gitList("ls-files", "-z", "--cached", "--others", "--exclude-standard")) {
    if (existsSync(path)) cpSync(path, join(directory, path), { recursive: true, verbatimSymlinks: true });
  }
  const result = spawnSync("gitleaks", ["dir", "--no-banner", "--redact", "--verbose", "."], {
    cwd: directory,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  status = result.status;
} finally {
  rmSync(directory, { recursive: true, force: true });
}
process.exit(status ?? 1);
