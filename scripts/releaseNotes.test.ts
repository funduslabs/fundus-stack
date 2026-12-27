// Tests of the text of a GitHub release.
import { strictEqual } from "node:assert/strict";
import { describe, it } from "node:test";
import { releaseNotes } from "./releaseNotes.ts";

const core = `# @fundusstack/platform-sdk

## 0.85.0

### Minor Changes

- abc1234: Adds a thing.

  With a second paragraph.

### Patch Changes

- def5678: Fixes a thing.

## 0.84.0

### Minor Changes

- 0000000: An older change.
`;
const ui = `# @fundusstack/module-sdk

## 0.85.0

### Minor Changes

- abc1234: Adds a thing.

  With a second paragraph.

### Patch Changes

- Updated dependencies [abc1234]
  - @fundusstack/platform-sdk@0.85.0
`;
const build =
  "# @fundusstack/build\n\n## 0.85.0\n\n### Patch Changes\n\n- @fundusstack/platform-sdk@0.85.0\n";

void describe("releaseNotes", () => {
  void it("lists every change of the version once, with its packages", () => {
    strictEqual(
      releaseNotes(new Map(Object.entries({ core, ui, build })), "0.85.0"),
      `## Minor Changes

- **core, ui:** abc1234: Adds a thing.

  With a second paragraph.

## Patch Changes

- **core:** def5678: Fixes a thing.
`,
    );
  });

  void it("says so when a version has no change", () => {
    strictEqual(
      releaseNotes(new Map([["build", build]]), "0.85.0"),
      "No change is recorded for this version.\n",
    );
  });
});
