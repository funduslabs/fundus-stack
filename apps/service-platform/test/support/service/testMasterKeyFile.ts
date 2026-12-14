import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * The key files of this Cucumber worker, written once: a file that workers
 * share and rewrite is empty for a moment, and a replica that starts then
 * reads an invalid key.
 */
const directory = mkdtempSync(join(tmpdir(), "fundus-platform-master-keys-"));
const files = { test: join(directory, "test"), next: join(directory, "next") };
writeFileSync(files.test, Buffer.alloc(32, 7).toString("base64"));
writeFileSync(files.next, Buffer.alloc(32, 8).toString("base64"));

/**
 * Returns the path of a file with a master key of envelope encryption for
 * tests: `test` is the key of every service, `next` the one a rotation
 * makes active. Test data only.
 */
export function testMasterKeyFile(name: "test" | "next" = "test"): string {
  return files[name];
}
