// What is compiled into the WebAssembly of @cf-wasm/photon, which reads the logos people upload:
//
//   node scripts/scanImageLibrary.ts           checks the installed version, as `pnpm scan:dependencies` in CI does
//   node scripts/scanImageLibrary.ts --write   fetches the lock file and writes the notices again, after an update
//
// Trivy and scanDependencies.ts see only the npm package. npm states the commit it was built from (its provenance), and
// the Cargo.lock of that commit names every Rust package. imageLibrary/ holds that file with its commit and hash, so
// that a check needs no download of it. The script asks OSV for their known faults, checks their licences
// (05 Dependencies § 5.8) and that the notices, which the image ships, hold each of them.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { git } from "./git.ts";
import { allowed } from "./licences.ts";

/** A Rust package of the Cargo.lock. */
interface Crate {
  readonly name: string;
  readonly version: string;
}

/** Where the lock file comes from, and what it must be. */
interface Source {
  /** The version of @cf-wasm/photon it belongs to. */
  readonly version: string;
  /** The commit of cf-wasm/cf-wasm that npm says this version was built from. */
  readonly commit: string;
  /** SHA-256 of the lock file. */
  readonly sha256: string;
}

/** Faults that do not concern us, each with the reason. */
const ACCEPTED: Readonly<Record<string, string>> = {
  "RUSTSEC-2021-0140": "rusttype is unmaintained; it draws text, which we never call.",
  "RUSTSEC-2026-0192": "ttf-parser is unmaintained; rusttype reads fonts with it, and we give it none.",
  "RUSTSEC-2025-0058": "custom_derive is unmaintained; it is a macro, used while the library is built.",
  "RUSTSEC-2024-0384": "instant is unmaintained; it reads the clock, which no image reaches.",
  "RUSTSEC-2024-0436": "paste is unmaintained; it is a macro, used while the library is built.",
  "RUSTSEC-2026-0097": "rand is unsound with a logger of one's own that draws random numbers; there is none.",
  "GHSA-cq8v-f236-94qc": "The same fault of rand as RUSTSEC-2026-0097.",
};

/** Packages of the Cargo.lock that are not in the WebAssembly, each with the reason. */
const NOT_COMPILED: Readonly<Record<string, string>> = {
  "zlib-rs": "flate2 compiles one backend, and that is miniz_oxide (see ZLIB_TRACES)",
  "unicode-ident": "used by macros while the library is built",
};

/**
 * What zlib-rs would leave in the file: its name, or messages every port of zlib holds. flate2 compiles exactly one
 * backend (its `src/ffi/mod.rs`), so miniz_oxide in the file shows by itself that no zlib is there.
 */
const ZLIB_TRACES = [
  "zlib-rs",
  "zlib_rs",
  "incorrect header check",
  "invalid distance too far back",
  "invalid stored block lengths",
  "incorrect data check",
];

/** A line of the notices that names a package: `- <name> <version>: <licence>`. */
const NOTICE_LINE = /^- (\S+) (\S+): (.+)$/gmu;

process.chdir(git("rev-parse", "--show-toplevel").trim());
const NOTICES = "apps/service-platform/IMAGE-LIBRARY-NOTICES.txt";
/** The Cargo.lock; under its own name Trivy would report every package in it as one of ours. */
const LOCK = "scripts/imageLibrary/photon.lock";
const SOURCE = "scripts/imageLibrary/source.json";

const failures: string[] = [];
const wasm = createRequire(join(process.cwd(), "apps/service-platform/package.json")).resolve(
  "@cf-wasm/photon/photon.wasm",
);
const folder = join(dirname(wasm), "../..");
const { version } = JSON.parse(readFileSync(join(folder, "package.json"), "utf8")) as { version: string };
const isWriting = process.argv.includes("--write");
if (isWriting) await writeLock(version);
const crates = cratesOf(version);
if (isWriting) writeNotices(crates);

const compiled = readFileSync(wasm).toString("latin1");
if (!compiled.includes("miniz_oxide-"))
  failures.push("miniz_oxide, the backend of flate2, is not in the file.");
for (const trace of ZLIB_TRACES) {
  if (compiled.includes(trace)) failures.push(`zlib-rs or another zlib: "${trace}" is in the file.`);
}

const noticed = new Map(
  [...readFileSync(NOTICES, "utf8").matchAll(NOTICE_LINE)].map(([, name, found, licence = ""]) => [
    `${name} ${found}`,
    licence,
  ]),
);
for (const { name, version: found } of crates) {
  const licence = noticed.get(`${name} ${found}`);
  if (licence === undefined)
    failures.push(`${name} ${found}: not in ${NOTICES}; run this script with --write.`);
  else if (!allowed(licence))
    failures.push(`${name} ${found}: licensed under ${licence}, which § 5.8 does not list.`);
}
failures.push(...(await faultsOf(crates)));

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(
  `${crates.length} Rust packages in @cf-wasm/photon ${version} pass § 5.8 and have no fault that concerns us.`,
);

/** The Rust packages of the lock file, which must be the one of the given version of the library. */
function cratesOf(release: string): readonly Crate[] {
  const source = JSON.parse(readFileSync(SOURCE, "utf8")) as Source;
  if (source.version !== release) {
    console.error(
      `${LOCK} belongs to @cf-wasm/photon ${source.version}, installed is ${release}; run this script with --write.`,
    );
    process.exit(1);
  }
  const lock = readFileSync(LOCK, "utf8");
  if (sha256Of(lock) !== source.sha256) {
    console.error(`${LOCK} is not the file of commit ${source.commit}: its hash differs from ${SOURCE}.`);
    process.exit(1);
  }
  const packages = [...lock.matchAll(/name = "(.+)"\nversion = "(.+)"\nsource = "registry/gu)];
  if (packages.length === 0) throw new Error(`${LOCK} names no package.`);
  return packages
    .map(([, name = "", found = ""]) => ({ name, version: found }))
    .filter(({ name }) => !(name in NOT_COMPILED));
}

/** Fetches the Cargo.lock at the commit npm says the version was built from, and writes it with its source. */
async function writeLock(release: string): Promise<void> {
  const { attestations } = await json<{
    attestations: readonly { predicateType: string; bundle: { dsseEnvelope: { payload: string } } }[];
  }>(`https://registry.npmjs.org/-/npm/v1/attestations/@cf-wasm%2fphoton@${release}`);
  const provenance = attestations.find(({ predicateType }) => predicateType.includes("slsa.dev/provenance"));
  const statement = Buffer.from(provenance?.bundle.dsseEnvelope.payload ?? "", "base64").toString();
  const commit = /"gitCommit":\s*"([0-9a-f]{40})"/u.exec(statement)?.[1];
  if (commit === undefined) throw new Error(`npm names no commit for @cf-wasm/photon ${release}.`);
  const answer = await answerOf(
    `https://raw.githubusercontent.com/cf-wasm/cf-wasm/${commit}/packages/photon/crate/Cargo.lock`,
  );
  const lock = await answer.text();
  const source: Source = { version: release, commit, sha256: sha256Of(lock) };
  writeFileSync(LOCK, lock);
  writeFileSync(SOURCE, `${JSON.stringify(source, null, 2)}\n`);
}

/** The SHA-256 of a text in hexadecimal. */
function sha256Of(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

/** The known faults of the packages, but those of ACCEPTED. */
async function faultsOf(all: readonly Crate[]): Promise<readonly string[]> {
  const queries = all.map((crate) => ({
    version: crate.version,
    package: { name: crate.name, ecosystem: "crates.io" },
  }));
  const { results } = await json<{ results: readonly { vulns?: readonly { id: string }[] }[] }>(
    "https://api.osv.dev/v1/querybatch",
    { method: "POST", body: JSON.stringify({ queries }) },
  );
  return results.flatMap(({ vulns = [] }, index) =>
    vulns
      .filter(({ id }) => !(id in ACCEPTED))
      .map(
        ({ id }) =>
          `${all[index]?.name} ${all[index]?.version}: ${id}, see https://osv.dev/vulnerability/${id}.`,
      ),
  );
}

/** Writes the licence and the notices of every package, equal texts once. */
function writeNotices(all: readonly Crate[]): void {
  const owners = new Map<string, string[]>();
  const lines = all.map((crate) => {
    const { licence, texts } = licenceOf(crate);
    for (const text of texts)
      owners.set(text, [...(owners.get(text) ?? []), `${crate.name} ${crate.version}`]);
    return `- ${crate.name} ${crate.version}: ${licence}`;
  });
  const texts = [...owners].map(([text, names]) => `${"=".repeat(80)}\n${names.join(", ")}\n\n${text}\n`);
  const head = `The image library @cf-wasm/photon ${version} (Apache-2.0, see LICENSE.md beside this file) is compiled from Photon
(photon-rs, Apache-2.0), the standard library of Rust (MIT OR Apache-2.0) and these packages. Their notices follow.
Written by scripts/scanImageLibrary.ts --write.
`;
  writeFileSync(NOTICES, [head, `${lines.join("\n")}\n`, ...texts].join("\n"));
}

/** The licence a package declares and the texts it ships; of a choice that includes MIT, that of MIT. */
function licenceOf({ name, version: found }: Crate): { licence: string; texts: readonly string[] } {
  const target = mkdtempSync(join(tmpdir(), "crate-"));
  const url = `https://static.crates.io/crates/${name}/${name}-${found}.crate`;
  const unpacked = spawnSync("sh", [
    "-c",
    `curl -fsSL "$0" | tar xz -C "$1" --strip-components 1`,
    url,
    target,
  ]);
  if (unpacked.status !== 0) throw new Error(`${url} cannot be read: ${unpacked.stderr.toString()}`);
  const manifest = readFileSync(join(target, "Cargo.toml"), "utf8");
  const licence = (/^license = "(.+)"$/mu.exec(manifest)?.[1] ?? "none")
    .replaceAll("/", " OR ")
    .replaceAll(/\s+/gu, " ");
  const files = readdirSync(target).filter((file) =>
    /^(licen[sc]e|copying|copyright|notice|unlicense)/iu.test(file),
  );
  const ofMit = files.filter((file) => /mit|notice|copyright/iu.test(file));
  const texts = (licence.includes("MIT") && ofMit.length > 0 ? ofMit : files).map((file) =>
    readFileSync(join(target, file), "utf8").replaceAll("\r\n", "\n").trim(),
  );
  const authors =
    /^authors = \[([^\]]*)\]/mu.exec(manifest)?.[1]?.replaceAll(/\s+/gu, " ").trim() ?? "not named";
  return {
    licence,
    texts:
      texts.length > 0
        ? texts
        : [`The package holds no text of its licence, ${licence}. Its authors: ${authors}`],
  };
}

/** The answer of a server, whose body is JSON of the given type. */
async function json<TBody>(url: string, init?: RequestInit): Promise<TBody> {
  return (await (await answerOf(url, init)).json()) as TBody;
}

/** The answer of a server; fails on any other than a success. */
async function answerOf(url: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`${url} answers ${response.status}.`);
  return response;
}
