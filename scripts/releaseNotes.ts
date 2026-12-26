// The text of the GitHub release of a version: node scripts/releaseNotes.ts > notes.md
// Every change of the version from the changelogs, each once, with the packages it names.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { readVersion } from "./version.ts";

const WORKSPACE_DIRECTORIES = ["apps", "extensions", "packages", "tooling"];

/** The entries of one version in a changelog, by heading (`Minor Changes`, …), without raised dependencies. */
export function changesOf(changelog: string, version: string): Map<string, string[]> {
  const changes = new Map<string, string[]>();
  let isVersion = false;
  let entries: string[] | undefined;
  for (const line of changelog.split("\n")) {
    if (line.startsWith("## ")) {
      isVersion = line === `## ${version}`;
      entries = undefined;
    } else if (isVersion && line.startsWith("### ")) {
      entries = [];
      changes.set(line.slice("### ".length), entries);
    } else if (entries !== undefined && line.startsWith("- ")) {
      entries.push(line);
    } else if (entries !== undefined && entries.length > 0) {
      entries.push(`${entries.pop()}\n${line}`);
    }
  }
  for (const [heading, found] of changes) {
    const own = found
      .map((entry) => entry.trimEnd())
      .filter((entry) => !/^- (?:Updated dependencies|@fundusstack\/\S+@\d)/u.test(entry));
    if (own.length > 0) changes.set(heading, own);
    else changes.delete(heading);
  }
  return changes;
}

/** The notes of a version, from the changelog of each package by its name. */
export function releaseNotes(changelogs: ReadonlyMap<string, string>, version: string): string {
  const headings = new Map<string, Map<string, string[]>>();
  for (const [name, changelog] of changelogs) {
    for (const [heading, entries] of changesOf(changelog, version)) {
      const packages = headings.get(heading) ?? new Map<string, string[]>();
      headings.set(heading, packages);
      for (const entry of entries) packages.set(entry, [...(packages.get(entry) ?? []), name]);
    }
  }
  const sections = ["Major Changes", "Minor Changes", "Patch Changes"].flatMap((heading) => {
    const entries = [...(headings.get(heading) ?? [])];
    if (entries.length === 0) return [];
    const lines = entries.map(([entry, names]) => `- **${names.join(", ")}:** ${entry.slice("- ".length)}`);
    return [`## ${heading}\n\n${lines.join("\n")}\n`];
  });
  return sections.length === 0 ? "No change is recorded for this version.\n" : sections.join("\n");
}

if (import.meta.main) {
  const changelogs = new Map<string, string>();
  for (const directory of WORKSPACE_DIRECTORIES) {
    for (const folder of readdirSync(directory)) {
      const path = `${directory}/${folder}/CHANGELOG.md`;
      if (existsSync(path)) changelogs.set(folder, readFileSync(path, "utf8"));
    }
  }
  process.stdout.write(releaseNotes(changelogs, readVersion()));
}
