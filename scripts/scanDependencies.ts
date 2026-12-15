// The dependency scans of 04 Continuous integration § 4.9, over the installed
// dependencies: node scripts/scanDependencies.ts
// Trivy finds the vulnerabilities and licences of every package; this script
// fails on exactly those that 05 Dependencies § 5.7 and § 5.8 forbid, so a
// finding in a transitive dependency, which only an update of the dependency
// naming it can fix (§ 5.5), does not fail it.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { git } from "./git.ts";

/** § 5.8: the licences a shipped dependency may have. */
const allowedLicences = new Set([
  "MIT",
  "MIT-0",
  "ISC",
  "0BSD",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "Apache-2.0",
  "BlueOak-1.0.0",
  "CC0-1.0",
  "Unlicense",
  "MPL-2.0",
  "OFL-1.1",
]);

interface Importer {
  dependencies?: Record<string, { version: string }>;
  devDependencies?: Record<string, { version: string }>;
  optionalDependencies?: Record<string, { version: string }>;
}

interface TrivyPackage {
  Name: string;
  Version: string;
  Licenses?: string[];
}

interface TrivyVulnerability {
  VulnerabilityID: string;
  PkgName: string;
  InstalledVersion: string;
  FixedVersion?: string;
  Severity: string;
}

interface TrivyResult {
  Class: string;
  Type?: string;
  Packages?: TrivyPackage[];
  Vulnerabilities?: TrivyVulnerability[];
}

process.chdir(git("rev-parse", "--show-toplevel").trim());

// The packages the package.json files name, as `name@version` in the version
// pnpm-lock.yaml resolves; `link:` entries are workspace packages.
const lockfile = parse(readFileSync("pnpm-lock.yaml", "utf8")) as { importers: Record<string, Importer> };
const named = new Set<string>();
const shipped = new Set<string>();
for (const importer of Object.values(lockfile.importers)) {
  for (const field of ["dependencies", "devDependencies", "optionalDependencies"] as const) {
    for (const [name, { version }] of Object.entries(importer[field] ?? {})) {
      if (version.startsWith("link:")) continue;
      // A peer suffix, as in 1.0.0(react@19.0.0), is not part of the version.
      const key = `${name}@${version.replace(/\(.*$/, "")}`;
      named.add(key);
      if (field !== "devDependencies") shipped.add(key);
    }
  }
}

const trivy = spawnSync(
  "trivy",
  [
    "fs",
    "--quiet",
    "--scanners",
    "vuln,license",
    "--include-dev-deps",
    "--list-all-pkgs",
    "--format",
    "json",
    ".",
  ],
  { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "inherit"] },
);
if (trivy.error) throw trivy.error;
if (trivy.status !== 0) process.exit(trivy.status ?? 1);
const results = (JSON.parse(trivy.stdout) as { Results?: TrivyResult[] }).Results ?? [];
const pnpm = results.filter((result) => result.Class === "lang-pkgs" && result.Type === "pnpm");

const failures: string[] = [];

// § 5.7: HIGH or CRITICAL, with a fixed version.
for (const vulnerability of pnpm.flatMap((result) => result.Vulnerabilities ?? [])) {
  const key = `${vulnerability.PkgName}@${vulnerability.InstalledVersion}`;
  if (!named.has(key) || !["HIGH", "CRITICAL"].includes(vulnerability.Severity)) continue;
  if (!vulnerability.FixedVersion) continue;
  failures.push(
    `${key}: ${vulnerability.Severity} ${vulnerability.VulnerabilityID}, fixed in ${vulnerability.FixedVersion}.`,
  );
}

// § 5.8: every licence Trivy finds for a shipped dependency, each of them.
const licences = new Map<string, string[]>();
for (const pkg of pnpm.flatMap((result) => result.Packages ?? [])) {
  licences.set(`${pkg.Name}@${pkg.Version}`, pkg.Licenses ?? []);
}
for (const key of [...shipped].sort()) {
  const found = licences.get(key);
  if (found === undefined) failures.push(`${key}: Trivy does not report this dependency.`);
  else if (found.length === 0) failures.push(`${key}: Trivy finds no licence.`);
  else if (!found.every(allowed))
    failures.push(`${key}: licensed under ${found.join(", ")}, which § 5.8 does not list.`);
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`${named.size} dependencies pass the scans of § 5.7 and § 5.8.`);

/** Whether an SPDX licence expression allows use under a listed licence. */
function allowed(expression: string): boolean {
  const tokens = expression.match(/\(|\)|[^\s()]+/g) ?? [];
  let position = 0;
  // or := and ("OR" and)*; and := term ("AND" term)*; term := "(" or ")" | id ["WITH" id]
  const or = (): boolean => {
    let result = and();
    while (tokens[position] === "OR") {
      position++;
      result = and() || result;
    }
    return result;
  };
  const and = (): boolean => {
    let result = term();
    while (tokens[position] === "AND") {
      position++;
      result = term() && result;
    }
    return result;
  };
  const term = (): boolean => {
    const token = tokens[position++];
    if (token === "(") {
      const result = or();
      return tokens[position++] === ")" && result;
    }
    // An exception changes the licence, so it is no longer the listed one.
    if (tokens[position] === "WITH") {
      position += 2;
      return false;
    }
    return token !== undefined && allowedLicences.has(token);
  };
  return or() && position === tokens.length;
}
