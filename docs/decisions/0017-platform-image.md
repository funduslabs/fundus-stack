# 0017: The image fundus-platform and its release

- Status: accepted
- Date: 2026-12-02
- Builds on: [G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §2 and §3,
  [G-0015](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0015-interim-github-packages-registry.md) (interim private registry)

## Context

Products build their open-source bundle and their end-to-end tests on the
platform (ADR G-0011 §2.3), so they need `service-platform` as an image with
a version they can pin. `service-platform` is a private workspace package:
it is never published to npm, and until now it had no version. G-0015 keeps
everything unreleased private until the move to public registries, but only
names the npm registry.

## Decision

1. **One image `fundus-platform`**, built by
   `apps/service-platform/Dockerfile` from the repository root. It holds
   the Nitro output (`.output/`, every dependency bundled) and
   `migrations/` on the official Node.js Alpine image of the version in
   `.nvmrc`, without npm, Corepack or Yarn. Later it also serves the assets
   of `module-platform` (G-0011 §2.2).
2. **Runtime contract.** Runs as uid/gid `1000` (not root), listens on
   `PORT` (3000), reads `FUNDUS_CONFIG` (`/etc/fundus/fundus.config.yaml`,
   mounted; the image holds no installation configuration, G-0011 §3.2),
   takes secrets from the environment, and stops gracefully on `SIGTERM`.
   Its `HEALTHCHECK` probes `GET /health/ready`; orchestrators use
   `/health/live` for liveness and `/health/ready` for readiness. Labels
   follow the OCI image spec (`org.opencontainers.image.version`,
   `revision`, `created`, `source`, `licenses`).
3. **Registry.** In line with G-0015, the image goes to the GitHub Container
   Registry of the organisation, `ghcr.io/funduslabs/fundus-platform`, with
   private visibility. Pulling needs `docker login ghcr.io` with a token
   that has `read:packages`; CI of another repository needs read access to
   the package, granted like the npm packages (G-0015 §4). It moves to a
   public registry together with the packages (G-0015 §5).
4. **Versions come from Changesets.** `.changeset/config.json` sets
   `privatePackages.version: true`, so `service-platform` gets versions
   and a changelog like the published packages (without git tags).
   Changesets bumps a dependent only when a new version leaves its range,
   so `pnpm changeset:version` first runs `scripts/addPlatformChangeset.ts`:
   when a pending changeset bumps a workspace package in the runtime
   dependencies of `service-platform` (transitively) and none bumps
   `service-platform`, it adds a patch changeset for it. The release
   workflow builds the image for `linux/amd64` and `linux/arm64` when the
   version in `apps/service-platform/package.json` is not yet in the
   registry, and tags it `<version>`, `<major>.<minor>` and `latest`. It
   pushes only when the registry answers "not found" for the version; any
   other lookup failure fails the job, so a version is never pushed twice.
   `0.0.0` is never pushed.
5. **Local setup.** `deploy/compose/` runs the bundle without products for
   product development: several platform replicas behind a reverse proxy,
   PostgreSQL (database `fundus` with the platform's roles, database
   `spicedb`, no `CONNECT` for `PUBLIC`), SpiceDB on PostgreSQL, Valkey and
   Mailpit, in `single` mode. It is a local subset of G-0011 §2.3: only the
   platform runs with several replicas. Products join the network of the
   proxy and the platform (and, for their own schema, the one of
   PostgreSQL), never the one of Mailpit, Valkey and SpiceDB. CI builds the
   image and starts the setup from an empty volume on every pull request
   (`deploy/compose/smoke-test.sh`). The Helm chart
   `deploy/charts/fundus-platform/` follows separately.

## Consequences

- Products pin `ghcr.io/funduslabs/fundus-platform:<version>` (or
  `<major>.<minor>`) in their compose bundle and end-to-end tests, and need
  a registry login until the move to public registries.
- Private workspace packages (the apps and `tooling/`) get version bumps and
  changelogs in the version pull request too.
- Changes that reach the image without a changeset, such as Renovate
  updates of the Node base image or of a bundled npm dependency, publish no
  new image until the next version of `service-platform`. Until a check
  enforces it, such a pull request needs a `service-platform` changeset to
  be released.
- The image is built from the workspace sources, so it needs no npm
  registry token.

## Alternatives considered

- **An image for every push to `main`** (`sha-…`, `main`): products would
  follow unreleased changes; can be added once a product needs it.
- **Git tags or a manual workflow for image versions:** a second release
  process beside Changesets.
- **Docker Hub or a public registry now:** publishes unreleased code before
  the repository is public (G-0005, G-0015).
