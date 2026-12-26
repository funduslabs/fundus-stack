// Fails when an OpenAPI document of the working tree breaks the one on main
// (04 Continuous integration § 4.2 (2)).
import { existsSync, readFileSync } from "node:fs";
import { git, gitList } from "./git.ts";
import { breakingChange, findDocument, openApiDocument } from "./openApi.ts";

process.chdir(git("rev-parse", "--show-toplevel").trim());

const main = ["origin/main", "main"].find((ref) => {
  try {
    git("rev-parse", "--verify", "--quiet", `${ref}^{commit}`);
    return true;
  } catch {
    return false;
  }
});
if (main === undefined) throw new Error("Neither origin/main nor main exists: fetch main first.");

const files = gitList("ls-files", "-z").filter((path) => existsSync(path));
const failures = gitList("ls-tree", "-r", "-z", "--name-only", main, "--", "apps", "extensions", "packages")
  .filter((path) => openApiDocument.test(path))
  .map((path) => {
    const current = findDocument(files, path);
    return breakingChange(main, path, current && readFileSync(current, "utf8"));
  })
  .filter((failure) => failure !== undefined);

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
