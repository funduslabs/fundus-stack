import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Writes a master key of envelope encryption for tests to a file and returns
 * its path: `test` is the key of every service, `next` the one a rotation
 * makes active. Test data only.
 */
export function testMasterKeyFile(name: "test" | "next" = "test"): string {
  const file = join(tmpdir(), `fundus-platform-${name}-master-key`);
  writeFileSync(file, Buffer.alloc(32, name === "test" ? 7 : 8).toString("base64"));
  return file;
}
