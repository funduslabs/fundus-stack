# 0018: The Helm chart fundus-platform

- Status: accepted
- Date: 2026-12-02
- Builds on: [G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §2.3, §3 and §5,
  [G-0015](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0015-interim-github-packages-registry.md) (interim private registry),
  [0017](./0017-platform-image.md) (the image)

## Context

Products are self-hosted on Kubernetes with several replicas, and their
charts `fundus-<slug>` depend on a platform chart (conventions). The image
`fundus-platform` and the compose setup exist (ADR 0017); Kubernetes
installations need the same runtime contract as a chart: the configuration
file mounted into every container, secrets by reference, probes, a way for
product charts to register their product, and a release that products can
pin.

## Decision

1. **One chart `deploy/charts/fundus-platform/`.** It runs service-platform
   as a Deployment with several replicas (2 by default) behind a Service,
   with a PodDisruptionBudget (one replica unavailable at a time), soft
   spreading over nodes, startup and liveness probes on `/health/live`,
   readiness on `/health/ready`, the Prometheus endpoint on its own port
   behind a ClusterIP Service of its own (it has no authentication, so it
   is never on a `LoadBalancer` or `NodePort` Service; an optional
   ServiceMonitor), and the restricted pod security
   profile (uid 1000, read-only root file system, no capabilities, no
   service account token).
2. **`fundus.config.yaml` is a ConfigMap `<release>-fundus-config`**, mounted
   read-only into every platform container (G-0011 §3.2) and named after the
   release only (at most 49 characters, so the name is never shortened), so
   product charts in the same release mount the same file.
   The chart derives the connections, key rings, telemetry and products and
   merges `config.platform` over them; `config.sections` adds further
   top-level sections such as `products.<slug>`. A changed configuration
   rolls the replicas.
3. **Secrets by reference only.** The file holds `${env:NAME}` references;
   the Deployment fills them from the operator's Secret
   (`secrets.existingSecret`, fixed keys) and from Secrets named per product
   (`secretRef`). Further secrets come in through `extraEnv` or as mounted
   files (`${file:/path}`). The chart never takes a secret value in its
   values: it fails to render when a credential key of the platform section
   it knows (connections, SMTP password, OTLP headers, key ring keys) is not
   a reference. CI checks that every `${env:NAME}` the configuration uses is
   set by the Deployment.
4. **Products register through values.** A product is an entry
   `products.<slug>` (`origin`, `secretRef`, `plans`, `webhooks` with a
   `secretRef` each); a map, so several values files can each add one.
   Helm scopes subchart values to their parent, so an installation has one
   `fundus-platform` dependency where every product registers: a product
   chart for one product depends on it with a condition; a bundle of
   several products depends on it once and turns it off in each product
   chart.
5. **Ingress per tenant origin.** One Ingress: the host of `baseUrl` in
   `single` mode; `baseDomain` and `*.<baseDomain>` in `multi` mode, with
   one TLS Secret. Custom domains (G-0011 §5.3) follow once the platform
   resolves tenants from them.
6. **External services by default.** Production installations bring
   PostgreSQL (the database `fundus` with the platform's two roles,
   G-0011 §2.5), SpiceDB and Valkey. For evaluation the chart bundles single
   instances of PostgreSQL, SpiceDB (on that PostgreSQL), Valkey (with a
   password) and Mailpit (its inbox on the pod's loopback only), in the
   versions of the compose setup, with NetworkPolicies that admit only the
   platform (and SpiceDB and pods with `postgresql.clientPodLabels`, for
   PostgreSQL); they take effect where the cluster's network plugin enforces
   NetworkPolicy. It can generate the Secret
   (`secrets.generate`), keeping its values on upgrades and uninstall and
   failing rather than regenerating a missing or empty value of an
   existing Secret; that needs Helm to read the cluster, so installations
   rendered without it use `secrets.existingSecret`. These are templates of the chart, not third-party
   subcharts: no dependency on another vendor's chart catalogue and its
   images, and the same database layout as the compose setup.
7. **Release.** The chart's `version` and `appVersion` follow the version of
   service-platform (`scripts/syncChartVersion.ts` in
   `pnpm changeset:version`; CI checks it). The release workflow packages
   the chart after the image of the same version and pushes it as an OCI
   artifact to `oci://ghcr.io/funduslabs/charts` (package
   `charts/fundus-platform`, beside the image, which has its own name), with
   private visibility in line with G-0015 and ADR 0017, only when that
   version is not in the registry yet. `0.0.0` is never pushed.
8. **Tests.** CI lints the chart with every `ci/*-values.yaml`, checks the
   `fundus.config.yaml` each renders against the platform's schema
   (`pnpm --filter @funduslabs/service-platform config:check`), validates
   the production-like manifests against a kind cluster's API server, and
   installs the evaluation values on kind with the image built from the
   checkout: `helm test`, every replica ready, `/metrics`, a new operator
   sign-in code in Mailpit, then an upgrade to three replicas and the same
   checks.

## Consequences

- Product charts declare
  `dependencies: [{ name: fundus-platform, version: <range>, repository: oci://ghcr.io/funduslabs/charts }]`,
  add their entry under `fundus-platform.products`, mount
  `<release>-fundus-config`, and need `helm registry login ghcr.io` with a
  token that has `read:packages` until the move to public registries.
- Chart changes without a new service-platform version are not released; a
  pull request that changes the chart adds a `service-platform` changeset
  to release it, like changes to the image (ADR 0017).
- `platform.http.trustedProxies` takes exact addresses, but the addresses of
  ingress controller pods change. Until it accepts address ranges, the
  platform sees the controller as the client of every request, so per-client
  rate limits count all clients together. Raise
  `platform.rateLimits.requestsPerClient` or pin the controller's addresses.
- The bundled services have no high availability or backups; the README
  says so, and the chart's defaults leave them off.

## Alternatives considered

- **Bitnami or other third-party subcharts for PostgreSQL and Valkey:**
  less template code, but another vendor's release and image policy, and a
  different database layout than the compose setup.
- **Chart versions independent of the platform:** chart fixes without a
  platform release, but two version lines to match; can follow when the
  chart changes more often than the platform.
- **Products as a list:** Helm replaces lists instead of merging them, so
  two product charts could not both add their product.
