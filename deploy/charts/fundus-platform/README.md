# Helm chart fundus-platform

The Fundus platform on Kubernetes: the image `fundus-platform`
(`apps/service-platform`) with several replicas, its `fundus.config.yaml`,
and, for evaluation, PostgreSQL, SpiceDB, Valkey and Mailpit. Product charts
`fundus-<slug>` depend on it.

This README describes the code as it is today. The target architecture of the
platform differs in places (among them a gateway service of its own, a module
image and a service image per product, and service accounts instead of
personal access tokens); see "Where the rules live" in `AGENTS.md`.

| Resource                               | What it is                                                                                |
| -------------------------------------- | ----------------------------------------------------------------------------------------- |
| Deployment `<release>-fundus-platform` | service-platform, 2 replicas, probes on `/health/live` and `/health/ready`                |
| Service `<release>-fundus-platform`    | port `http` (3000); `…-metrics`: ClusterIP, port `metrics` (9464)                         |
| ConfigMap `<release>-fundus-config`    | `fundus.config.yaml`, mounted at `/etc/fundus/fundus.config.yaml`                         |
| Ingress (optional)                     | the tenant origins                                                                        |
| PodDisruptionBudget                    | one replica unavailable at a time                                                         |
| ServiceMonitor (optional)              | scrapes `/metrics` (Prometheus Operator)                                                  |
| Bundled services (optional)            | `…-postgresql`, `…-spicedb`, `…-valkey`, `…-mailpit`, NetworkPolicies, a generated Secret |

Needs Kubernetes 1.29 or later and Helm 3.8 or later (OCI charts), or Helm 4.
Release names have at most 49 characters, so the ConfigMap keeps the name
`<release>-fundus-config` that product charts mount.

## Install

The chart and the image are private until the move to public registries:
log in with a classic personal access token with `read:packages`, and give
the cluster the same token as an image pull secret.

```bash
helm registry login ghcr.io -u <github-user>            # password: the token
kubectl create secret docker-registry ghcr --docker-server=ghcr.io \
  --docker-username=<github-user> --docker-password=<token>
```

### Evaluation

Everything in the cluster, with random secrets, one tenant on
`http://localhost:3000`:

```bash
helm install fundus oci://ghcr.io/funduslabs/charts/fundus-platform --version <version> \
  --set 'imagePullSecrets[0].name=ghcr' \
  --set config.platform.setup.address=localhost:3000 \
  --set config.platform.setup.organisation=Acme \
  --set config.platform.setup.ownerEmail=owner@example.com \
  --set secrets.generate=true \
  --set postgresql.enabled=true --set spicedb.enabled=true \
  --set valkey.enabled=true --set mailpit.enabled=true \
  --wait
kubectl port-forward service/fundus-fundus-platform 3000:3000 &
kubectl port-forward deployment/fundus-fundus-platform-mailpit 8025 &   # its UI listens on loopback only
curl -s http://localhost:3000/health/ready
```

From a checkout, `helm install fundus deploy/charts/fundus-platform -f deploy/charts/fundus-platform/ci/evaluation-values.yaml`
does the same; [`ci/smoke-test.sh`](./ci/smoke-test.sh) checks it.

The generated Secret `<release>-fundus-platform-secrets` and PostgreSQL's
volume belong together and both outlive `helm uninstall`; to start over,
delete both:

```bash
helm uninstall fundus
kubectl delete secret fundus-fundus-platform-secrets
kubectl delete pvc data-fundus-fundus-platform-postgresql-0
```

The bundled services are single instances without high availability or
backups. They are for evaluation only.

### Production

Bring [external services](#external-services) and a [Secret](#secrets),
then install with your values. These are for many tenants, created by
operators; a self-hosted installation with one tenant sets
`config.platform.setup` instead of `operatorAddress`, `baseDomain` and
`operators`, and its address in `ingress.hosts` or none:

```yaml
# values.yaml
imagePullSecrets:
  - name: ghcr
replicaCount: 3
config:
  platform:
    operatorAddress: operator.fundus-ops.example.com
    baseDomain: fundus.example.com
    operators: [operator@example.com]
    spiceDb:
      url: http://spicedb.authz.svc:8443
    mail:
      from: Fundus <no-reply@example.com>
      smtp:
        host: smtp.example.com
secrets:
  existingSecret: fundus-platform
ingress:
  enabled: true
  className: nginx
  hosts: ["*.fundus.example.com"]
  tls:
    enabled: true
    secretName: fundus-tls
```

```bash
helm install fundus oci://ghcr.io/funduslabs/charts/fundus-platform --version <version> -f values.yaml --wait
```

[`ci/production-values.yaml`](./ci/production-values.yaml) is a fuller
example (many tenants, a product, an SMTP password).

## First run

**One tenant (self-hosted).** With `config.platform.setup` the first start
creates the tenant and invites its owner by mail. No operator and no API call
is needed, and every installed product is enabled for the tenant.

```yaml
config:
  platform:
    setup:
      address: fundus.example.com
      organisation: Example GmbH
      ownerEmail: owner@example.com
```

| Field          | Meaning                              | Applied             |
| -------------- | ------------------------------------ | ------------------- |
| `address`      | The address of the tenant            | At every start      |
| `organisation` | The name of the organisation         | Only at first start |
| `ownerEmail`   | The email address of the first owner | Only at first start |

A new address is a new token issuer: it ends every session and token, so
everyone signs in again. The Ingress serves the address without it being
listed in `ingress.hosts`. The section changes only the tenant it created, and
creates none while the installation has tenants from elsewhere.

The owner accepts the link of the mail. A mail that fails does not stop the
start; send the invitation again, with a new link, until the owner accepted it:

```bash
kubectl exec deployment/<release>-fundus-platform -- node .output/commands/index.mjs send-owner-invitation
```

A locked-out owner or operator gets back in with a command on the server
(the service README lists them): `reset-owner-access <email> [<tenant slug>]`
and `reset-operator-access <email>`, run the same way.

**Many tenants.** Without `setup`, operators create tenants: set
`operatorAddress` and `operators`, sign in there (`principalType: operator`)
and `POST /api/platform/v1/tenants`.

## Configuration

`fundus.config.yaml` is rendered into the ConfigMap `<release>-fundus-config`. The chart sets
these keys of the `platform` section itself:

| Key                                 | Set to                                                               |
| ----------------------------------- | -------------------------------------------------------------------- |
| `database.url`, `database.ownerUrl` | `${env:PLATFORM_DATABASE_URL}`, `${env:PLATFORM_DATABASE_OWNER_URL}` |
| `spiceDb.presharedKey`              | `${env:SPICEDB_PRESHARED_KEY}`                                       |
| `spiceDb.url`                       | the bundled SpiceDB, when `spicedb.enabled`                          |
| `valkey.url`                        | `${env:PLATFORM_VALKEY_URL}`                                         |
| `keyManagement`                     | `type: file` with the master key `k1` mounted from the Secret        |
| `mail.smtp`                         | the bundled Mailpit, when `mailpit.enabled`                          |
| `telemetry.prometheus`              | `0.0.0.0:<metrics.port>`, when `metrics.enabled`; not overridable    |
| `products`                          | from [`products`](#adding-a-product)                                 |
| `internalSubscribers`               | from [`internalSubscribers`](#adding-an-internal-subscriber)         |
| `http.tls`, `internalAddress`       | the mounted certificate and `<fullname>:<service.port>`, with `mtls` |

`config.platform` is merged over them, so every key of the platform's
schema (`apps/service-platform/src/config/platformConfigSchema.ts`) can be
set, and any of the above overridden.

#### Master key

Stored secrets are encrypted with one data key per tenant, and the master key
encrypts the data keys. To rotate the file master key, mount a second Secret,
add it under a new id and make it active; the platform wraps the data keys
again at its next start, without encrypting a secret again. Roll out the new
key with `active: k1` first, so that replicas of the old configuration never
meet a data key they cannot read:

```yaml
config:
  platform:
    keyManagement:
      active: k2
      keys:
        k2: /etc/fundus-master-key-2/master-key # k1 stays until every data key is wrapped again
extraVolumes:
  - name: master-key-2
    secret: { secretName: fundus-platform-master-key-2 }
extraVolumeMounts:
  - { name: master-key-2, mountPath: /etc/fundus-master-key-2, readOnly: true }
```

For a master key in the transit engine of OpenBao or HashiCorp Vault, no key
file is mounted:

```yaml
config:
  platform:
    keyManagement:
      type: transit
      address: https://openbao:8200
      key: fundus # an aes256-gcm96 transit key
      token: ${env:PLATFORM_TRANSIT_TOKEN} # or tokenFile, written by an agent
extraEnv:
  - name: PLATFORM_TRANSIT_TOKEN
    valueFrom:
      secretKeyRef: { name: openbao-token, key: token }
```

`config.sections` adds further top-level sections, e.g. `products.<slug>`
for the deployables of products. A changed configuration rolls the
replicas.

### Tenancy and Ingress

There is no tenancy mode: one tenant or many is data. Every tenant stores
its full address, and the platform finds the tenant of a request by its
`Host` header. The Ingress serves the addresses of the tenants
(`ingress.hosts`, wildcards allowed, e.g. `*.fundus.example.com`), the host
name of `setup.address` and the host name of the operator address.

| Setting                           | Meaning                                                                                                                                                   |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `config.platform.operatorAddress` | The domain of the operators, `host` or `host:port`. It belongs to no tenant and is not a subdomain next to them. Without it nothing answers for operators |
| `config.platform.operators`       | The email addresses of the operators. While the list is empty, the tenant endpoints answer `404` everywhere                                               |
| `config.platform.baseDomain`      | Only completes the first part an operator enters: `acme` becomes `acme.<baseDomain>`. Optional; an operator can enter the full address instead            |
| `ingress.hosts`                   | The addresses of the tenants the Ingress serves; with `ingress.enabled`, required unless `setup` or `operatorAddress` gives one                           |

Custom domains of tenants are not served yet. With `ingress.tls.enabled`, one TLS Secret (`ingress.tls.secretName`) covers
every host; for many tenants that is a wildcard certificate.

Event streams (`/api/platform/v1/events`, server-sent events) need
unbuffered answers and long read timeouts at the Ingress controller, e.g.
for ingress-nginx:

```yaml
ingress:
  annotations:
    nginx.ingress.kubernetes.io/proxy-buffering: "off"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "3600"
```

**Client addresses.** Set `config.platform.http.trustedProxies` to the
addresses of the Ingress controller, so rate limits and logs see the
client. It takes exact addresses for now; while the controller's addresses
change, the platform counts every client as the controller, so raise
`config.platform.rateLimits.requestsPerClient` accordingly.

## Mutual TLS

With `mtls.enabled` the platform connects inside the installation over mutual TLS only (note "API gateway", section
mTLS, in the vault): it serves only HTTPS, answers no request without a client certificate of the internal authority
but its health checks (the probes switch to `scheme: HTTPS` and need no certificate), and reaches the products over
mutual TLS. It needs [cert-manager](https://cert-manager.io):

- **The internal authority.** `mtls.issuerRef` names an Issuer or ClusterIssuer of an authority you run. Without it the
  chart creates one: a self-signed root (ECDSA P-256, ten years) in the Secret `<fullname>-internal-authority` and the
  Issuer `<fullname>-internal`. The authority stays the same; only the certificates it issues rotate.
- **The platform's certificate.** A Certificate `<fullname>-internal-tls` for the Service's names, for server and client,
  valid for `mtls.duration` (90 days) and renewed with a new key `mtls.renewBefore` (30 days) before its end: in that
  overlap the old and the new certificate are both valid. The Secret is mounted as a folder at `/etc/fundus-tls`, so the
  platform reads a renewal within a minute, without a restart.
- **Not yet with the Ingress.** An Ingress controller has no certificate of the internal authority; only
  `service-gateway` does, and this chart does not include it yet. The chart refuses `mtls.enabled` with
  `ingress.enabled`. Run the gateway in front of the platform yourself, with `tls` and a certificate of the same
  issuer, until the chart includes it; then mutual TLS becomes its default.

- **The internal address.** The platform answers the other services at `<fullname>:<service.port>`
  (`internalAddress`), where it takes the tenant from the verified JWT instead of `Host` (note "Tenancy", section
  Addressing, in the vault). Products call it at `https://<fullname>:<service.port>` (`internalUrl` of
  `@fundusstack/platform-sdk`). The issuers of the tenants use `https` there and on every other address, also behind
  the Ingress that ends TLS; set `config.platform.publicScheme: http` only when the tenants are served over plain HTTP.

Product charts get their certificate from the same issuer (`issuerRef` of the Certificate:
`<fullname>-internal`, kind `Issuer`) and set `https://` as their origin.

## Secrets

The chart never takes a secret value in its values. `fundus.config.yaml`
holds references, filled from Secrets. The chart refuses to render when a
credential key of `config.platform` (database URLs, `spiceDb.presharedKey`,
`valkey.url`, `mail.smtp.password`, `telemetry.otlp.headers`, `keyManagement.token`) is not a reference `${env:NAME}` or `${file:/path}`. What it
cannot classify, product sections in `config.sections` and `extraEnv`, is
not checked: reference secrets there too
(`valueFrom.secretKeyRef` in `extraEnv`).

`secrets.existingSecret` names a Secret with these keys:

| Key                     | Value                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------- |
| `database-url`          | `postgres://platform_app:<password>@<host>:5432/fundus`: the application role          |
| `database-owner-url`    | `postgres://platform_owner:<password>@<host>:5432/fundus`: the owner role (migrations) |
| `spicedb-preshared-key` | the preshared key SpiceDB was started with                                             |
| `valkey-url`            | `redis://[user:password@]<host>:6379[/db]`                                             |
| `master-key`            | `openssl rand -base64 32` (the master key, with `keyManagement.type: file`)            |

```bash
kubectl create secret generic fundus-platform \
  --from-literal=database-url='postgres://platform_app:…@postgres:5432/fundus' \
  --from-literal=database-owner-url='postgres://platform_owner:…@postgres:5432/fundus' \
  --from-literal=spicedb-preshared-key='…' \
  --from-literal=valkey-url='redis://:…@valkey:6379' \
  --from-literal=master-key="$(openssl rand -base64 32)"
```

Keep the master key safe: without it, stored secrets cannot be read.

Further secrets are referenced in `config.platform` as `${env:NAME}` with
the variable in `extraEnv`, or as `${file:/path}` with a Secret mounted
through `extraVolumes` and `extraVolumeMounts`:

```yaml
config:
  platform:
    mail:
      smtp:
        password: ${file:/etc/fundus/secrets/smtp-password}
extraVolumes:
  - name: smtp
    secret:
      secretName: fundus-smtp
      items: [{ key: password, path: smtp-password }]
extraVolumeMounts:
  - name: smtp
    mountPath: /etc/fundus/secrets
    readOnly: true
```

`secrets.generate` (evaluation only) creates the Secret with random values
for the bundled services instead. It keeps the values of an existing Secret,
which only `helm install` and `helm upgrade` against the cluster can read:
rendered without the cluster (`helm template`, many GitOps tools) every
render has new values that do not match PostgreSQL's volume, so such
installations use `secrets.existingSecret`. The chart fails when the
existing Secret lacks a key, instead of generating a replacement.

## External services

| Service    | Needs                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PostgreSQL | 18, the version the platform is tested with. A database `fundus` with the owner role `platform_owner` (may create schemas: `grant create on database fundus`) and the application role `platform_app` (no `BYPASSRLS`), as [`deploy/compose/postgres/init/10-platform.sh`](../../compose/postgres/init/10-platform.sh) creates them. The platform creates its schema `platform`, migrates it and grants `platform_app` its rights. |
| SpiceDB    | Its HTTP API (`--http-enabled`) with a preshared key, on a datastore with high availability (e.g. PostgreSQL). Set `config.platform.spiceDb.url`. The platform writes its schema at start.                                                                                                                                                                                                                                         |
| Valkey     | Or Redis: pub/sub only, nothing to keep, with a password. `valkey-url` in the Secret.                                                                                                                                                                                                                                                                                                                                              |
| SMTP       | `config.platform.mail`. Sign-in codes and invitations are sent by mail.                                                                                                                                                                                                                                                                                                                                                            |

## Adding a product

A product is an entry under `products`, keyed by its slug. Every product listed is installed and, on a platform without operators, enabled for the tenant at each start. Secrets come from Secrets by `secretRef`; the chart turns
them into variables `FUNDUS_PRODUCT_<SLUG>_SECRET` and references to them.

```yaml
products:
  example:
    origin: http://fundus-fundus-example:3000
    secretRef: { name: example-platform-credentials, key: client-secret }
```

## Adding an internal subscriber

An internal subscriber is a service of the installation that reacts to the events of every tenant, by event type
alone, whether or not it is a product: the MCP gateway, `service-operator`, or a product that wants to hear of
`platform.user.deleted`. It is an entry under `internalSubscribers`, keyed by its name. The signing secret
(`whsec_<base64 of at least 24 bytes>`) comes from a Secret by `secretRef`; the chart turns it into a variable
`FUNDUS_SUBSCRIBER_<NAME>_SECRET` and a reference to it. The URL is posted to from the platform directly, not
through the proxy, so it may be any address.

```yaml
internalSubscribers:
  example:
    url: http://fundus-fundus-example:3000/webhooks/platform
    eventTypes: ["platform.user.deleted", "platform.product.*", "platform.tenant.purge_due"]
    secretRef: { name: example-platform-credentials, key: webhook-secret }
```

A tenant is deleted for good only after every product of `products` has confirmed that it deleted its data, so
each product subscribes to `platform.tenant.purge_due` and has a credential (`secret` or `jwks`) to confirm with.
The data of a disabled product goes the same way: the product subscribes to `platform.product.purge_due` (covered by
`platform.product.*`), and until it has confirmed, it cannot be enabled again for that tenant.

Every value of a subchart is scoped to its parent, so an installation has
exactly one `fundus-platform` dependency, and every product is registered
there:

- **One product:** the product chart `fundus-<slug>` depends on this chart
  (with a condition) and registers its product for it.
- **Several products:** a bundle chart depends on `fundus-platform` and on
  each product chart with `fundus-platform.enabled: false`, and registers
  every product under its own `fundus-platform.products`. The map lets
  several values files of the bundle add products one by one.

```yaml
# Chart.yaml of fundus-example
dependencies:
  - name: fundus-platform
    version: ~0.1.0
    repository: oci://ghcr.io/funduslabs/charts
    condition: fundus-platform.enabled
```

```yaml
# values.yaml of fundus-example
fundus-platform:
  enabled: true
  products:
    example:
      origin: http://fundus-fundus-example:3000 # the product's Service in the release fundus
      secretRef: { name: example-platform-credentials, key: client-secret }
  config:
    sections:
      products:
        example: {} # the product's own section of fundus.config.yaml
```

The product's containers mount the ConfigMap `<release>-fundus-config` at
`/etc/fundus/fundus.config.yaml` and reach the platform at
`http://<release>-fundus-platform:3000`. Values are not templated, so a
product chart's README tells operators to set the `origin` for their
release name. A product that keeps data in the bundled PostgreSQL labels
its pods with `postgresql.clientPodLabels`, so the NetworkPolicy lets them in.

**Private registry in product CI.** Until the move to public registries, a
product repository's workflow pulls the chart and the image with
`GITHUB_TOKEN`: give the job `permissions: { packages: read }`, run
`helm registry login ghcr.io` with the token, and grant the repository
**Read** access to both packages (`charts/fundus-platform` and
`fundus-platform`) under _Manage Actions access_.

## Values

| Key                                              | Default                               | Description                                                                                                                    |
| ------------------------------------------------ | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `image.repository`                               | `ghcr.io/funduslabs/service-platform` | Image of service-platform                                                                                                      |
| `image.tag`                                      | the chart's `appVersion`              | Image tag                                                                                                                      |
| `image.digest`                                   | `""`                                  | `sha256:…`; pulls by digest when set                                                                                           |
| `image.pullPolicy`                               | `IfNotPresent`                        |                                                                                                                                |
| `imagePullSecrets`                               | `[]`                                  | Pull secret for ghcr.io while the image is private                                                                             |
| `replicaCount`                                   | `2`                                   | Platform replicas                                                                                                              |
| `config.platform`                                | `operators: []`                       | The `platform` section, merged over the chart's ([Configuration](#configuration))                                              |
| `config.platform.operatorAddress`                | unset                                 | The address of the operators; also served by the Ingress ([Tenancy and Ingress](#tenancy-and-ingress))                         |
| `config.platform.baseDomain`                     | unset                                 | Completes the first part of a tenant's address                                                                                 |
| `config.platform.setup`                          | unset                                 | The one tenant of a self-hosted installation ([First run](#first-run))                                                         |
| `config.sections`                                | `{}`                                  | Further top-level sections of `fundus.config.yaml`                                                                             |
| `products`                                       | `{}`                                  | Products by slug ([Adding a product](#adding-a-product))                                                                       |
| `internalSubscribers`                            | `{}`                                  | Internal subscribers by name ([Adding an internal subscriber](#adding-an-internal-subscriber))                                 |
| `secrets.existingSecret`                         | `""`                                  | Secret with the platform's secrets ([Secrets](#secrets))                                                                       |
| `secrets.generate`                               | `false`                               | Evaluation: generate that Secret; needs the bundled PostgreSQL, SpiceDB and Valkey                                             |
| `extraEnv`, `extraEnvFrom`                       | `[]`                                  | Extra environment of the platform containers                                                                                   |
| `extraVolumes`, `extraVolumeMounts`              | `[]`                                  | Extra volumes, e.g. Secrets as files                                                                                           |
| `service.type`, `service.port`                   | `ClusterIP`, `3000`                   |                                                                                                                                |
| `ingress.enabled`                                | `false`                               | One Ingress for the tenant addresses and the operator address ([Tenancy and Ingress](#tenancy-and-ingress))                    |
| `ingress.hosts`                                  | `[]`                                  | The addresses of the tenants; wildcards allowed                                                                                |
| `ingress.className`, `ingress.annotations`       | `""`, `{}`                            |                                                                                                                                |
| `ingress.tls.enabled`, `ingress.tls.secretName`  | `false`, `""`                         | One TLS Secret for every host                                                                                                  |
| `metrics.enabled`, `metrics.port`                | `true`, `9464`                        | The Prometheus endpoint `/metrics`, on its own port and ClusterIP Service, without authentication                              |
| `networkPolicy.enabled`                          | `true`                                | Only the platform (and SpiceDB, for PostgreSQL) reaches the bundled services                                                   |
| `mtls.enabled`                                   | `false`                               | Mutual TLS inside the installation with cert-manager ([Mutual TLS](#mutual-tls)); not with `ingress.enabled`                   |
| `mtls.issuerRef`                                 | `{}`                                  | Issuer of the internal authority (`kind`, `name`); empty: the chart creates a self-signed one                                  |
| `mtls.duration`, `mtls.renewBefore`              | `2160h`, `720h`                       | Validity of the platform's certificate and the overlap of its renewal                                                          |
| `metrics.serviceMonitor.enabled`                 | `false`                               | A ServiceMonitor; `interval` (`30s`) and `labels`                                                                              |
| `podDisruptionBudget.enabled`, `.maxUnavailable` | `true`, `1`                           |                                                                                                                                |
| `serviceAccount.create`, `.name`, `.annotations` | `true`, `""`, `{}`                    | No token is mounted                                                                                                            |
| `podAnnotations`, `podLabels`                    | `{}`                                  |                                                                                                                                |
| `podSecurityContext`, `securityContext`          | uid 1000, read-only root, no caps     | Restricted pod security profile                                                                                                |
| `resources`                                      | requests 100m / 256Mi, limit 512Mi    |                                                                                                                                |
| `startupProbe`, `livenessProbe`                  | `/health/live`                        |                                                                                                                                |
| `readinessProbe`                                 | `/health/ready`                       | Ready once migrated, the manifests read and the SpiceDB schema written                                                         |
| `topologySpreadConstraints`                      | spread over nodes, soft               | Without `labelSelector`, the chart selects the platform's pods                                                                 |
| `nodeSelector`, `tolerations`, `affinity`        | `{}`, `[]`, `{}`                      |                                                                                                                                |
| `priorityClassName`                              | `""`                                  |                                                                                                                                |
| `terminationGracePeriodSeconds`                  | `30`                                  |                                                                                                                                |
| `postgresql.enabled`                             | `false`                               | Evaluation: bundled PostgreSQL; `image`, `persistence` (`enabled`, `size` 8Gi, `storageClass`), `clientPodLabels`, `resources` |
| `spicedb.enabled`                                | `false`                               | Evaluation: bundled SpiceDB on that PostgreSQL; `image`, `resources`                                                           |
| `valkey.enabled`                                 | `false`                               | Evaluation: bundled Valkey with a password; `image`, `resources`                                                               |
| `mailpit.enabled`                                | `false`                               | Evaluation: bundled Mailpit for every mail; `image`, `resources`                                                               |

`values.schema.json` checks the values; the platform checks
`fundus.config.yaml` itself when it starts.

## Development

```bash
helm lint --strict deploy/charts/fundus-platform -f deploy/charts/fundus-platform/ci/evaluation-values.yaml
kind create cluster --name fundus
docker build -f apps/service-platform/Dockerfile -t service-platform:ci .
kind load docker-image service-platform:ci --name fundus
helm install fundus deploy/charts/fundus-platform -f deploy/charts/fundus-platform/ci/evaluation-values.yaml \
  --set image.repository=service-platform --set image.tag=ci --set image.pullPolicy=Never --wait
deploy/charts/fundus-platform/ci/smoke-test.sh fundus
```

CI runs the same (`.github/workflows/ci.yml`, job `chart`). The chart's
`version` and `appVersion` follow `apps/service-platform/package.json`;
`pnpm changeset:version` sets them, and the release workflow pushes the
chart to `oci://ghcr.io/funduslabs/charts` with the image of that version.
A change to the chart is released with the next version of
service-platform: add a changeset for `@fundusstack/service-platform`.
