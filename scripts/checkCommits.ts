// The commit checks of 04 Continuous integration § 4.4, over every commit after
// the base up to the head: node scripts/checkCommits.ts <base> <head>
import { spawnSync } from "node:child_process";
import { checkChangesets, checkChangesetTypes } from "./changesets.ts";
import { checkScope } from "./commitScope.ts";
import { fileAt, git, gitList } from "./git.ts";
import { checkMigrations } from "./migrationJournals.ts";
import { breakingChange, findDocument, openApiDocument } from "./openApi.ts";

const [baseName, headName, ...rest] = process.argv.slice(2);
if (baseName === undefined || headName === undefined || rest.length > 0) {
  console.error("usage: pnpm check:commits <base> <head>");
  process.exit(2);
}
process.chdir(git("rev-parse", "--show-toplevel").trim());

const resolve = (name: string) => git("rev-parse", "--verify", "--end-of-options", `${name}^{commit}`).trim();
const head = resolve(headName);
// Where the two parted, so a base that moved on adds nothing to the range.
const target = resolve(baseName);
const base = git("merge-base", target, head).trim();
const range = `${base}..${head}`;

/** Runs a tool that prints its own findings; true when it passed. */
function run(command: string, args: string[]): boolean {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.error) throw result.error;
  return result.status === 0;
}

const failures: string[] = [];
const commits = git("rev-list", "--reverse", range).split("\n").filter(Boolean);
// A merge that brings main back into next holds every change of the hotfix, whose own commits are checked here.
const ownCommits = git("rev-list", "--reverse", "--no-merges", range).split("\n").filter(Boolean);
for (const commit of ownCommits) {
  const parent = resolve(`${commit}^`);
  const found = checkScope(commit, parent);
  for (const path of gitList("diff", "--name-only", "--no-renames", "-z", parent, commit)) {
    if (!openApiDocument.test(path)) continue;
    const current = findDocument(gitList("ls-tree", "-r", "-z", "--name-only", commit), path);
    const breaking = breakingChange(parent, path, current && fileAt(commit, current));
    if (breaking !== undefined) found.push(breaking);
  }
  const subject = git("log", "-1", "--format=%h %s", commit).trim();
  failures.push(...found.map((failure) => `${subject}: ${failure}`));
}

if (commits.length > 0) {
  failures.push(
    ...checkChangesets(base, head),
    ...checkChangesetTypes(ownCommits, head),
    ...checkMigrations(target, head),
  );
  if (!run("pnpm", ["exec", "commitlint", "--from", base, "--to", head])) {
    failures.push("commitlint rejects a commit message.");
  }
  const gitleaks = ["git", "--no-banner", "--redact", "--verbose"];
  if (!run("gitleaks", [...gitleaks, `--log-opts=--diff-merges=first-parent ${range}`, "."])) {
    failures.push("gitleaks finds a secret in a commit.");
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`${commits.length} commits pass the commit checks.`);
