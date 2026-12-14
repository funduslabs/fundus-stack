// Read-only access to the repository for the check scripts.
import { execFileSync } from "node:child_process";

export function git(...args: string[]): string {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
}

/** The entries of a `-z` output of git. */
export function gitList(...args: string[]): string[] {
  return git(...args)
    .split("\0")
    .filter((entry) => entry !== "");
}

/** The content of a file in a commit, or undefined when the commit has no such file. */
export function fileAt(commit: string, path: string): string | undefined {
  if (gitList("ls-tree", "-z", "--name-only", commit, "--", path).length === 0) return undefined;
  return git("show", `${commit}:${path}`);
}
