/**
 * @file Run by `pnpm coverage:merge <folder>` in CI, where each machine runs one part of the features
 * (`CUCUMBER_SHARD`) and keeps its records: puts the records of every part, a folder of its own in `<folder>`,
 * into `coverage/`, so the gates (`pnpm test:features:gates`) see the whole suite. Every part names its files after
 * its process, and two machines can use the same process ID, so each file gets the name of its part too.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { resetCoverage } from "@fundusstack/testing-sdk/coverage";
import { coverageDirectory } from "../test/support/coverageDirectory.ts";

/** The folders of records: the API calls and the two-tenant probes. */
const RECORDS = ["api", "contract"];
/** The OpenAPI document of the service under test, the same in every part. */
const DOCUMENT = "openapi.json";

const source = process.argv[2];
if (source === undefined) throw new Error("usage: pnpm coverage:merge <folder>");
const parts = readdirSync(source, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
if (parts.length === 0) throw new Error(`${source} holds no part.`);

resetCoverage(coverageDirectory);
mkdirSync(coverageDirectory, { recursive: true });
const documents = new Set<string>();
for (const part of parts) {
  documents.add(readFileSync(join(source, part, DOCUMENT), "utf8"));
  cpSync(join(source, part, DOCUMENT), join(coverageDirectory, DOCUMENT));
  for (const records of RECORDS) {
    const from = join(source, part, records);
    if (!existsSync(from)) continue;
    for (const file of readdirSync(from)) {
      cpSync(
        join(from, file),
        join(coverageDirectory, records, `${basename(file, ".ndjson")}-${part}.ndjson`),
      );
    }
  }
}
if (documents.size > 1) throw new Error("The parts tested services with different OpenAPI documents.");
console.log(`Merged the records of ${parts.length} parts.`);
