// Whether the weekly release makes an attempt now: node scripts/releasePlan.ts
// Runs in a checkout of `next` with all of its history and writes `attempt` and `week` to the outputs of the step.
//
// The first attempt is on Tuesday at 09:00 German time. Until Thursday 18:00 every push to `next` starts another one,
// until a release is out: its commit on `main` names the week in the trailer `Release-Week`.
import { appendFileSync, readdirSync } from "node:fs";
import { git } from "./git.ts";
import { releaseWeek } from "./releaseWeek.ts";

/** Why there is no attempt now, or undefined when there is one. */
function reasonToWait(week: string, isOpen: boolean): string | undefined {
  if (!isOpen) return "Releases are made from Tuesday 09:00 to Thursday 18:00, German time.";
  if (git("log", "--format=%H", `--grep=^Release-Week: ${week}$`, "origin/main").trim() !== "") {
    return `The release of the week ${week} is out.`;
  }
  const changesets = readdirSync(".changeset").filter((file) => file.endsWith(".md") && file !== "README.md");
  return changesets.length === 0 ? "No changeset is waiting, so there is nothing to release." : undefined;
}

process.chdir(git("rev-parse", "--show-toplevel").trim());
const { week, isOpen } = releaseWeek(new Date());
const reason = reasonToWait(week, isOpen);
console.log(reason ?? `An attempt at the release of the week ${week}.`);

// `main` can move forward only to a commit that contains it.
if (reason === undefined && git("rev-list", "-1", "HEAD..origin/main").trim() !== "") {
  console.error("main has commits that next does not have: bring main back into next first.");
  process.exitCode = 1;
}
const output = process.env["GITHUB_OUTPUT"];
if (output !== undefined) appendFileSync(output, `attempt=${reason === undefined}\nweek=${week}\n`);
