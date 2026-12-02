/**
 * @file Checks a `fundus.config.yaml` against the platform's schema without
 * its secrets: every `${env:NAME}` reference gets a dummy value of the
 * right shape (a `whsec_` secret for webhook secrets, 32 random bytes in
 * base64 for encryption keys, a word otherwise). CI runs it on the file the
 * Helm chart renders (ADR 0018): `node scripts/checkConfig.ts <file>`.
 */
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { loadPlatformConfig } from "../src/config/loadPlatformConfig.ts";

const file = process.argv[2];
if (file === undefined) throw new Error("Usage: node scripts/checkConfig.ts <fundus.config.yaml>");

for (const [, name = ""] of readFileSync(file, "utf8").matchAll(/\$\{env:([^}]+)\}/gu)) {
  if (/WEBHOOK_\d+_SECRET$/u.test(name)) process.env[name] = `whsec_${randomBytes(32).toString("base64")}`;
  else if (name.includes("ENCRYPTION_KEY")) process.env[name] = randomBytes(32).toString("base64");
  else process.env[name] = "dummy";
}
process.env.FUNDUS_CONFIG = file;
const config = loadPlatformConfig();
console.log(
  `${file}: valid, ${config.tenancy.mode} mode, products ${JSON.stringify(config.products.map((product) => product.slug))}.`,
);
