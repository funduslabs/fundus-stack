# Helm chart fundus-platform

The Fundus platform on Kubernetes: the chart of each of its deployables, the Ingress to the proxy, the internal
authority, the SMTP mail service, and, for evaluation, PostgreSQL, SpiceDB, Valkey and Mailpit. Product charts
`fundus-<slug>` depend on it.

Every deployable of the platform is one image and one chart (note "Components and deployment", Packaging), and this
chart includes them:

| Chart                                        | Image                                  | What it runs                                                                                      |
| -------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [`service-proxy`](../service-proxy/)         | `ghcr.io/funduslabs/service-proxy`     | The single entry point: every request from outside passes it, and the way out                     |
| [`service-platform`](../service-platform/)   | `ghcr.io/funduslabs/service-platform`  | The authorisation server, tenants, users, the authorisation API, the registry and webhooks        |
| [`app-platform`](../app-platform/)           | `ghcr.io/funduslabs/app-platform`      | The host app as static files                                                                      |
| [`service-smtp-mail`](../service-smtp-mail/) | `ghcr.io/funduslabs/service-smtp-mail` | The mail service: delivers the system mails over SMTP; on by default, replaceable ([Mail](#mail)) |

| Resource                                 | What it is                                                                                                                    |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Deployment `<release>-service-proxy`     | 2 replicas; Service `<release>-service-proxy` (port `http`, 3000) and `…-way-out` (3001, ClusterIP)                           |
| Deployment `<release>-service-platform`  | 2 replicas; Service port `http` (3000), `…-metrics` (9464); ConfigMap `<release>-fundus-config` with its `fundus.config.yaml` |
| Deployment `<release>-app-platform`      | 2 replicas; Service port `http` (8080), reached by the proxy only                                                             |
| Deployment `<release>-service-smtp-mail` | 2 replicas; Service port `http` (3000), reached by the platform only ([Mail](#mail))                                          |
| PodDisruptionBudget, probes              | for each of the three: one replica unavailable at a time                                                                      |
| NetworkPolicies                          | `service-platform` and `app-platform` closed to all but the proxy (and the installation's pods, for the platform)             |
| Certificates, Issuer                     | the internal authority and the certificates of the platform and the proxy (cert-manager)                                      |
| Ingress (optional)                       | the tenant origins, to the proxy's Service only                                                                               |
| ServiceMonitor (optional)                | scrapes the platform's `/metrics` (Prometheus Operator)                                                                       |
| PrometheusRule (optional)                | the alerts of the mail queue (Prometheus Operator, [Mail](#mail))                                                             |
| Bundled services (optional)              | `<release>-fundus-platform-postgresql`, `…-spicedb`, `…-valkey`, `…-mailpit`, NetworkPolicies, a generated Secret             |

Each chart of a deployable is published on its own as well, but the platform needs all three: install this one. Its
values hold each chart's values under the chart's name (`service-platform:`, `service-proxy:`, `app-platform:`), and
[global values](#global-values) that all three read.

Needs Kubernetes 1.29 or later, Helm 3.8 or later (OCI charts) or Helm 4, and, with mutual TLS (the default),
[cert-manager](https://cert-manager.io). Release names have at most 49 characters, so the ConfigMap keeps the name
`<release>-fundus-config` that product charts mount.

**The host page.** `service-proxy` forwards the host page to `app-platform` (`https://<release>-app-platform:8080`,
over mutual TLS, closed to all but the proxy) and sets its Content Security Policy. No image contains the build of
another.

## Install

The charts and the images are private until the move to public registries:
log in with a classic personal access token with `read:packages`, and give
the cluster the same token as an image pull secret.

```bash
helm registry login ghcr.io -u <github-user>            # password: the token
kubectl create secret docker-registry ghcr --docker-server=ghcr.io \
  --docker-username=<github-user> --docker-password=<token>
```

### Verify the signatures

Every image and every chart is signed by its digest with [cosign](https://docs.sigstore.dev/cosign/), keyless:
the release workflow of this repository signs with its GitHub OIDC token, so there is no key to distribute, and the
signature is recorded in Sigstore's public transparency log. Each also carries a SLSA build provenance
(`https://slsa.dev/provenance/v1`), signed the same way, that names the commit it was built from. Verify both before
you install a version, with cosign 3 logged in to ghcr.io (`cosign login ghcr.io -u <github-user>`, or
`docker login`):

```bash
verify() { # verify <artifact> <version>
  # The repository was called fundusstack before it became fundus-stack: older versions carry the old name.
  local identity='^https://github\.com/funduslabs/(fundusstack|fundus-stack)/\.github/workflows/release\.yml@refs/heads/main$'
  local issuer='https://token.actions.githubusercontent.com'
  cosign verify --certificate-identity-regexp "$identity" --certificate-oidc-issuer "$issuer" "ghcr.io/funduslabs/$1:$2"
  cosign verify-attestation --type slsaprovenance1 \
    --certificate-identity-regexp "$identity" --certificate-oidc-issuer "$issuer" "ghcr.io/funduslabs/$1:$2" > /dev/null
}
verify charts/fundus-platform <version>   # the version of service-platform
verify service-platform <version>
verify service-proxy <version>
verify app-platform <version>
```

Verify the chart of each deployable (`charts/<deployable>`) the same way when you install it on its own. `cosign verify`
prints the digest it verified: pin each image to it (`<deployable>.image.digest`) so the cluster runs exactly what was
verified. To enforce the signatures in the cluster, give an admission controller such as Sigstore's policy-controller
or Kyverno the same identity and issuer for `ghcr.io/funduslabs/*`. Versions released before signing began carry no signature.

### Evaluation

Everything in the cluster, with random secrets, one tenant on `http://localhost:3000`. cert-manager first:

```bash
helm install cert-manager oci://quay.io/jetstack/charts/cert-manager --version <version> \
  --namespace cert-manager --create-namespace --set crds.enabled=true --wait
helm install fundus oci://ghcr.io/funduslabs/charts/fundus-platform --version <version> \
  -f deploy/charts/fundus-platform/ci/evaluation-values.yaml \
  --set 'service-platform.imagePullSecrets[0].name=ghcr' \
  --set 'service-proxy.imagePullSecrets[0].name=ghcr' \
  --set 'app-platform.imagePullSecrets[0].name=ghcr' \
  --wait
kubectl port-forward service/fundus-service-proxy 3000:3000 &
kubectl port-forward deployment/fundus-fundus-platform-mailpit 8025 &   # its UI listens on loopback only
curl -s http://localhost:3000/health/ready
```

[`ci/evaluation-values.yaml`](./ci/evaluation-values.yaml) names kind's networks in `global.fundus.clusterNetworks`;
set those of your cluster.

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

Bring [external services](#external-services), cert-manager and a [Secret](#secrets), then install with your values.
These are for many tenants, created by operators; a self-hosted installation with one tenant sets
`service-platform.config.platform.setup` instead of `operatorAddress`, `baseDomain` and `operators`, and its address in
`ingress.hosts` or none:

```yaml
# values.yaml
global:
  fundus:
    secretName: fundus-platform
    clusterNetworks: [10.0.0.0/16, 10.96.0.0/12, 192.168.0.0/24] # pods, services, nodes
service-platform:
  imagePullSecrets: [{ name: ghcr }]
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
service-proxy:
  imagePullSecrets: [{ name: ghcr }]
  replicaCount: 3
app-platform:
  imagePullSecrets: [{ name: ghcr }]
service-smtp-mail:
  imagePullSecrets: [{ name: ghcr }]
  config:
    smtp:
      host: smtp.example.com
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
example (many tenants, a product, an SMTP server with a login, an issuer of your own).

## Global values

`global.fundus` is read by every chart of the platform. `{{ … }}` in it is rendered, e.g. `{{ .Release.Name }}`.

| Key                                 | Default                                                 | Meaning                                                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `secretName`                        | `{{ .Release.Name }}-fundus-platform-secrets`           | The Secret with the installation's secrets ([Secrets](#secrets))                                                                                                        |
| `clusterNetworks`                   | `[]`, required                                          | The pod, service and node networks of the cluster (CIDRs): the proxy's way out never reaches them, and the platform trusts the `X-Forwarded-For` of the proxy from them |
| `mtls.enabled`                      | `true`                                                  | Mutual TLS inside the installation ([Mutual TLS](#mutual-tls))                                                                                                          |
| `mtls.issuerRef`                    | `Issuer` `{{ .Release.Name }}-fundus-platform-internal` | The cert-manager issuer of the internal authority                                                                                                                       |
| `mtls.duration`, `mtls.renewBefore` | `2160h`, `720h`                                         | Validity of every certificate, and the overlap of its renewal                                                                                                           |

## First run

**One tenant (self-hosted).** With `service-platform.config.platform.setup` the first start
creates the tenant and invites its owner by mail. No operator and no API call
is needed, and every installed product is enabled for the tenant.

```yaml
service-platform:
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

The owner accepts the link of the mail. The invitation waits in the queue of the
platform until the mail service takes it, so a mail service that starts after the
platform or is down for a while delays it but does not lose it. Send it again,
with a new link, until the owner accepted it:

```bash
kubectl exec deployment/<release>-service-platform -- node .output/commands/index.mjs send-owner-invitation
```

A locked-out owner or operator gets back in with a command on the server
(the service README lists them): `reset-owner-access <email> [<tenant slug>]`
and `reset-operator-access <email>`, run the same way.

**Many tenants.** Without `setup`, operators create tenants: set
`operatorAddress` and `operators`, sign in there (`principalType: operator`)
and `POST /api/platform/v1/tenants`.

## Configuration

### service-platform

`fundus.config.yaml` of the platform is rendered into the ConfigMap `<release>-fundus-config`. The chart sets these keys
of the `platform` section itself:

| Key                                 | Set to                                                                                       |
| ----------------------------------- | -------------------------------------------------------------------------------------------- |
| `database.url`, `database.ownerUrl` | `${env:PLATFORM_DATABASE_URL}`, `${env:PLATFORM_DATABASE_OWNER_URL}`                         |
| `spiceDb.presharedKey`              | `${env:SPICEDB_PRESHARED_KEY}`                                                               |
| `valkey.url`                        | `${env:PLATFORM_VALKEY_URL}`                                                                 |
| `keyManagement`                     | `type: file` with the master key `k1` mounted from the Secret                                |
| `telemetry.prometheus`              | `0.0.0.0:<metrics.port>`, when `metrics.enabled`; not overridable                            |
| `products`                          | from [`products`](#adding-a-product)                                                         |
| `internalSubscribers`               | from [`internalSubscribers`](#adding-an-internal-subscriber)                                 |
| `mail.service`                      | `url` from `mailService.url`, `secret` `${env:PLATFORM_MAIL_SIGNING_SECRET}` ([Mail](#mail)) |
| `wayOut.url`                        | the way out of the proxy, `https://<release>-service-proxy-way-out:3001`                     |
| `http.trustedProxies`               | `global.fundus.clusterNetworks`, where the proxy's pods are                                  |
| `http.tls`, `internalAddress`       | the mounted certificate and `<release>-service-platform:3000`, with mutual TLS               |

`service-platform.config.platform` is merged over them, so every key of the platform's schema
(`apps/service-platform/src/config/platformConfigSchema.ts`) can be set, and any of the above overridden. `{{ … }}` in
it is rendered: [`ci/evaluation-values.yaml`](./ci/evaluation-values.yaml) names the bundled SpiceDB and Mailpit that
way.

#### Master key

Stored secrets are encrypted with one data key per tenant, and the master key
encrypts the data keys. To rotate the file master key, mount a second Secret,
add it under a new id and make it active; the platform wraps the data keys
again at its next start, without encrypting a secret again. Roll out the new
key with `active: k1` first, so that replicas of the old configuration never
meet a data key they cannot read:

```yaml
service-platform:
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
service-platform:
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

`service-platform.config.sections` adds further top-level sections, e.g. `products.<slug>`
for the deployables of products. A changed configuration rolls the
replicas.

### service-proxy

The proxy's `fundus.config.yaml` (ConfigMap `<release>-service-proxy-config`) has its `proxy` section only. The
chart sets:

| Key                                                                        | Set to                                                                                    |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `platformUrl`                                                              | `https://<release>-service-platform:3000` (`http://` without mutual TLS)                  |
| `appPlatformUrl`                                                           | `https://<release>-app-platform:8080` (`http://` without mutual TLS)                      |
| `valkey.url`                                                               | `${env:PROXY_VALKEY_URL}`, the `valkey-url` of the Secret                                 |
| `tls`                                                                      | its certificate of the internal authority (CN `service-proxy`), with mutual TLS           |
| `wayOut`                                                                   | port 3001, `clusterNetworks` from the global values, the rest from `service-proxy.wayOut` |
| `durations.forwardTimeout`, `forwardIdleTimeout`, `eventStreamIdleTimeout` | `service-proxy.durations`: `30s`, `1m`, `75s`                                             |

`service-proxy.config.proxy` is merged over them (`apps/service-proxy/src/config/proxyConfigSchema.ts`).

**The way out** (policy § 9.5 (6)) is always on, and neither the platform nor the proxy starts without it: the
platform delivers the webhooks of tenants and fetches the `jwks_uri` of clients through it, and the proxy reaches
customer services only with its address guard (FUN-293). A `jwks_uri` reaches no private address unless
`service-platform.config.platform.oauth.jwksUri.canReachPrivateNetworks` is `true`, because anyone may register a client. It never reaches
`global.fundus.clusterNetworks` or `service-proxy.wayOut.blockedNetworks`; `shouldBlockPrivateNetworks: true` refuses every
private address, as in Fundus Cloud. Its port has a Service of its own that no Ingress names, and its NetworkPolicy lets
in only the pods of the installation (`app.kubernetes.io/part-of: fundus`) and `service-proxy.networkPolicy.wayOutFrom`.

**Event streams** (server-sent events) stay open while they are silent for less than
`service-proxy.durations.eventStreamIdleTimeout`, three heartbeats of the platform's event stream (FUN-301).

### Tenancy and Ingress

There is no tenancy mode: one tenant or many is data. Every tenant stores its full address, and the platform finds the
tenant of a request by its `Host` header. The Ingress serves the addresses of the tenants (`ingress.hosts`, wildcards
allowed, e.g. `*.fundus.example.com`), the host names of `setup.address`, of the operator address and of `serviceAddresses`, and
names only the Service of the proxy (policy § 9.5 (1)).

| Setting                                                                                                   | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `service-platform.config.platform.operatorAddress`                                                        | The domain of the operators, `host` or `host:port`. It belongs to no tenant and is not a subdomain next to them. Without it nothing answers for operators                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `service-platform.config.platform.operators`                                                              | The email addresses of the operators. While the list is empty, the tenant endpoints answer `404` everywhere                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `service-platform.config.platform.modules`                                                                | Modules of the user interface that belong to no product, which every tenant has, e.g. `[{ slug: handbook, name: Handbook, url: "http://{{ .Release.Name }}-module-handbook:8080" }]`. A module with a service of its own names it in `origin`, and every tenant reaches it at `/api/<slug>/…`. Empty by default                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `service-platform.config.platform.support`                                                                | `contactUrl`: where the people of every organization ask for help, a `mailto:` address or a web page such as a ticket form or the link of a Teams chat. The console links it wherever it offers help, unless a module provides more than a link. Without both it offers none                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `service-platform.config.platform.operatorServices`                                                       | The services operators reach on `operatorAddress` besides the platform, e.g. `[{ slug: operator, url: "http://{{ .Release.Name }}-service-operator:3000/api/operator" }]`: the proxy forwards `/api/<slug>/…` there with an operator JWT whose `aud` is the slug. Empty by default                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `service-platform.config.platform.serviceAddresses`                                                       | Services with a public address of their own, for people who have no tenant yet, e.g. `[{ host: api.example.com, slug: signup, url: "https://{{ .Release.Name }}-service-signup:3000/api/signup" }]`: the proxy serves the operations there that the service declares `public` for the address, and [nothing else](../../../apps/service-proxy/README.md#addresses-of-single-services). The Ingress serves the hosts without listing them, its certificate has to cover them, and no tenant can have one. Empty by default                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `service-platform.config.platform.demos`                                                                  | `service` (`slug`, `jwks`): the one service of the installation that may create, fill, hand over and delete demos, at `internalAddress` and with `private_key_jwt`; it needs `operatorAddress` and one of `demos.baseDomain` and `baseDomain`. `baseDomain`: the [domain every demo is directly below](../../../apps/service-platform/README.md#a-domain-for-demos), `acme.<demos.baseDomain>`, where no other tenant gets an address; the Ingress needs it in `ingress.hosts` (`*.demo.example.com`) and in its certificate. Without it demos are below `baseDomain`. `products`: the slugs of the products every demo has. `contactUrl`: a web page or `mailto:` address, linked as "Talk to us" where a feature is [off in demos](../../../.docs/demo-features.md) and at the address of an ended demo. `shouldReportContact`: whether a click on that link in place of a feature becomes the event `platform.demo.contact_requested`, with the feature and without the user; `false` by default. `keptAfterEnd`: how long that service keeps the data of an ended demo (`30d`), only for the [date on that page](../../../apps/service-platform/README.md#the-end-of-a-demo). Off by default, see [Demos that a service manages](../../../apps/service-platform/README.md#demos-that-a-service-manages) |
| `service-platform.config.platform.baseDomain`                                                             | Only completes the first part an operator enters: `acme` becomes `acme.<baseDomain>`. Optional; an operator can enter the full address instead                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `service-platform.config.platform.reservedHosts`                                                          | The host names no tenant may have (`409` `host_reserved`), because the installation uses them for its own hosts: a label under `baseDomain` (`www` reserves `www.<baseDomain>`, any port) and under `demos.baseDomain`, or a full host name. Default `[www, mail, smtp, api, admin, operator, mailpit, smoke]`; a list of its own replaces the default, so repeat the defaults you keep. The operator address and the hosts of `serviceAddresses` are reserved without being listed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `ingress.hosts`                                                                                           | The addresses of the tenants the Ingress serves; with `ingress.enabled`, required unless `setup` or `operatorAddress` gives one                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `service-platform.config.platform.durations.deletionPeriod`                                               | The grace period before a final deletion, `30d` by default: how long a tenant stays marked for deletion, and the data of a disabled product is kept, before an operator can start the final deletion. Until then the deletion can be undone; a shorter period in production leaves less time to undo one                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `service-platform.config.platform.durations.deletionReminder`                                             | How often operators are reminded by email of what waits to be deleted, `7d` by default: the first reminder comes this long after the mark or the disabling. Each item of the mail links to the operators' console on `operatorAddress`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `service-platform.config.platform.rateLimits.signInCodesPerDay`                                           | For a mail service with a daily allowance: how many sign-in codes in 24 hours go to users in browsers that never signed in with their address, over all tenants. The rest of the allowance is kept for everybody else and the operators. Off by default ([limits of sign-in codes](../../../apps/service-platform/README.md#limits-of-sign-in-codes))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `service-platform.config.platform.rateLimits.invitationsPerDay`, `demoMailsPerDay`, `allDemosMailsPerDay` | How many invitations and welcome mails the people of one tenant send in 24 hours, and how many mails those in one demo, and in all demos together, cause in all, sign-in codes included. Off by default                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `service-platform.config.platform.durations.signInCodePauseLimit`                                         | The longest pause between two mails with a sign-in code to one address, `10m` by default, with which nobody waits; `2h` allows one address 16 mails in 24 hours                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

Custom domains of tenants are not served yet. With `ingress.tls.enabled`, one TLS Secret (`ingress.tls.secretName`)
covers every host; for many tenants that is a wildcard certificate.

Event streams (`/api/platform/v1/events`, server-sent events) need unbuffered answers and long read timeouts at the
Ingress controller, e.g. for ingress-nginx:

```yaml
ingress:
  annotations:
    nginx.ingress.kubernetes.io/proxy-buffering: "off"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "3600"
```

**Client addresses.** Set `service-proxy.config.proxy.http.trustedProxies` to the addresses or networks of the
Ingress controller, so rate limits and logs see the client. The platform trusts the proxy's `X-Forwarded-For` from
`global.fundus.clusterNetworks`.

## Mutual TLS

With `global.fundus.mtls.enabled` (the default) the services of the installation connect over mutual TLS only (note
"API gateway", section mTLS, in the vault). The platform serves only HTTPS and answers no request without a client
certificate of the internal authority but its health checks (its probes switch to `scheme: HTTPS` and need no
certificate); so does `app-platform`. The proxy reaches the platform, `app-platform` and the products over mutual
TLS, and serves its way out with it. It
needs [cert-manager](https://cert-manager.io):

- **The internal authority.** With `mtls.createAuthority` (the default) the chart creates a self-signed root (ECDSA
  P-256, ten years) in the Secret `<release>-fundus-platform-internal-authority` and the Issuer
  `<release>-fundus-platform-internal`, which `global.fundus.mtls.issuerRef` names. For an authority you run, name its
  Issuer or ClusterIssuer there and turn `mtls.createAuthority` off. The authority stays the same; only the
  certificates it issues rotate.
- **The certificates.** From that issuer: `<release>-service-platform-internal-tls` (CN `service-platform`, the names
  of its Service) and `<release>-service-proxy-internal-tls` (CN `service-proxy`, which the platform requires of the
  proxy, and the names of the way out's Service), each for server and client, and
  `<release>-app-platform-internal-tls` (CN `app-platform`, the names of its Service, server only), valid for
  `global.fundus.mtls.duration`
  (90 days) and renewed with a new key `renewBefore` (30 days) before its end: in that overlap the old and the new
  certificate are both valid. The Secrets are mounted as folders at `/etc/fundus-tls`, so the services read a renewal
  within a minute, without a restart.
- **The Ingress** ends the TLS of the clients and forwards to the proxy, which needs no client certificate from it.
- **The internal address.** The platform answers the other services at `<release>-service-platform:3000`
  (`internalAddress`), where it takes the tenant from the verified JWT instead of `Host` (note "Tenancy", section
  Addressing, in the vault). Products call it at `https://<release>-service-platform:3000` (`internalUrl` of
  `@fundusstack/platform-sdk`). The issuers of the tenants use `https` there and on every other address, also behind
  the Ingress that ends TLS; set `service-platform.config.platform.publicScheme: http` only when the tenants are served
  over plain HTTP.

Product charts get their certificate from the same issuer and set `https://` as their origin.

Without mutual TLS the platform cannot tell the proxy by its certificate, so the proxy gets no JWT for a session
cookie or an access token (policy § 9.2 (6), `tls_client_auth`): it answers `502` to every request to an operation of
the platform that needs one. Turn `global.fundus.mtls.enabled` off only for an evaluation without sign-in.

## Secrets

The chart never takes a secret value in its values. `fundus.config.yaml`
holds references, filled from Secrets. The chart refuses to render when a
credential key of `service-platform.config.platform` (database URLs, `spiceDb.presharedKey`,
`valkey.url`, `mail.service.secret`, `telemetry.otlp.headers`, `keyManagement.token`) is not a reference `${env:NAME}` or `${file:/path}`. What it
cannot classify, product sections in `config.sections` and `extraEnv`, is
not checked: reference secrets there too
(`valueFrom.secretKeyRef` in `extraEnv`).

`global.fundus.secretName` names a Secret with these keys, which every chart of the platform reads:

| Key                     | Value                                                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `database-url`          | `postgres://platform_app:<password>@<host>:5432/fundus`: the application role                       |
| `database-owner-url`    | `postgres://platform_owner:<password>@<host>:5432/fundus`: the owner role (migrations)              |
| `spicedb-preshared-key` | the preshared key SpiceDB was started with                                                          |
| `valkey-url`            | `redis://[user:password@]<host>:6379[/db]`: the platform's and the proxy's                          |
| `master-key`            | `openssl rand -base64 32` (the master key, with `keyManagement.type: file`)                         |
| `mail-signing-secret`   | `whsec_` and `openssl rand -base64 32`: shared by the platform and its mail service ([Mail](#mail)) |
| `smtp-password`         | the password of the SMTP server, when `service-smtp-mail.config.smtp.user` is set                   |

```bash
kubectl create secret generic fundus-platform \
  --from-literal=database-url='postgres://platform_app:…@postgres:5432/fundus' \
  --from-literal=database-owner-url='postgres://platform_owner:…@postgres:5432/fundus' \
  --from-literal=spicedb-preshared-key='…' \
  --from-literal=valkey-url='redis://:…@valkey:6379' \
  --from-literal=master-key="$(openssl rand -base64 32)" \
  --from-literal=mail-signing-secret="whsec_$(openssl rand -base64 32)"
```

Keep the master key safe: without it, stored secrets cannot be read.

Further secrets are referenced in `service-platform.config.platform` as
`${env:NAME}` with the variable in `service-platform.extraEnv`, or as
`${file:/path}` with a Secret mounted through `extraVolumes` and
`extraVolumeMounts`:

```yaml
service-platform:
  config:
    platform:
      telemetry:
        otlp:
          endpoint: https://otlp.example.com
          headers:
            authorization: ${file:/etc/fundus/secrets/otlp-authorization}
  extraVolumes:
    - name: otlp
      secret:
        secretName: fundus-otlp
        items: [{ key: authorization, path: otlp-authorization }]
  extraVolumeMounts:
    - name: otlp
      mountPath: /etc/fundus/secrets
      readOnly: true
```

`secrets.generate` (evaluation only) creates the Secret `global.fundus.secretName` with random values
for the bundled services and the mail service instead. It keeps the values of an existing Secret,
which only `helm install` and `helm upgrade` against the cluster can read:
rendered without the cluster (`helm template`, many GitOps tools) every
render has new values that do not match PostgreSQL's volume, so such
installations bring their own Secret. The chart fails when the
existing Secret lacks a key, instead of generating a replacement.

## External services

| Service    | Needs                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PostgreSQL | 18, the version the platform is tested with. A database `fundus` with the owner role `platform_owner` (may create schemas: `grant create on database fundus`) and the application role `platform_app` (no `BYPASSRLS`), as [`deploy/compose/postgres/init/10-platform.sh`](../../compose/postgres/init/10-platform.sh) creates them. The platform creates its schema `platform`, migrates it and grants `platform_app` its rights. |
| SpiceDB    | Its HTTP API (`--http-enabled`) with a preshared key, on a datastore with high availability (e.g. PostgreSQL). Set `service-platform.config.platform.spiceDb.url`. The platform writes its schema at start.                                                                                                                                                                                                                        |
| Valkey     | Or Redis: one per installation. `valkey-url` in the Secret; the platform and the proxy use it (pub/sub, nothing to keep). Give every further service an ACL user of its own, limited to its key prefix, as the bundled Valkey does ([Valkey users](#valkey-users)).                                                                                                                                                                |
| SMTP       | A mail server the SMTP mail service hands every mail to (`service-smtp-mail.config.smtp`), or a mail service of your own instead ([Mail](#mail)). Sign-in codes and invitations are sent by mail.                                                                                                                                                                                                                                  |

## Mail

The platform hands every system mail (sign-in codes, invitations, welcome mails, the reminder of deletions) to one
**mail service**, through an encrypted queue of its own: a mail waits there until the mail service takes it, and is
tried again until it expires. The platform knows no SMTP. The mail service and its mail provider can read sign-in codes
and invitation links, so they must be trusted like the platform itself. The contract, and how to write a mail service:
[`.docs/mail-service.md`](../../../.docs/mail-service.md).

The platform reads its address from `service-platform.mailService.url` and the signing secret both sides share from a
key of a Secret, `service-platform.mailService.secretRef` (the key `mail-signing-secret` of the installation's Secret by
default); the chart sets `platform.mail.service` from them. Only the platform's pods reach the mail service
(NetworkPolicy).

**SMTP (the default).** The chart includes the SMTP mail service, `service-smtp-mail`, and the platform finds it
without further settings. It reads the signing secret from the installation's Secret too. Give it the SMTP server:

```yaml
service-smtp-mail:
  config:
    smtp:
      host: smtp.example.com
      port: 587 # 465 with tls: implicit
      user: fundus # its password: the key smtp-password of the installation's Secret
  networkPolicy:
    smtpTo: [{ ipBlock: { cidr: 203.0.113.25/32 } }] # the SMTP server; every address when empty
```

Every key of `service-smtp-mail` is in [its README](../service-smtp-mail/README.md). For evaluation,
[`ci/evaluation-values.yaml`](./ci/evaluation-values.yaml) points it at the bundled Mailpit
(`mailpit.enabled`), which takes mails from it alone.

**A mail service of your own.** Any service of the contract replaces it by configuration alone: turn the SMTP mail
service off and name yours, with its signing secret in a Secret:

```yaml
service-smtp-mail:
  enabled: false
service-platform:
  mailService:
    url: https://mail.example.com/fundus # https, or http to a name inside the cluster without a dot
    secretRef:
      name: fundus-mail-service
      key: signing-secret
```

Let only the platform's pods (`app.kubernetes.io/name: service-platform`, `app.kubernetes.io/component: platform`)
reach a mail service that runs in the cluster.

**Check it.** Send a test mail straight to the mail service; the command says whether it accepted the mail, or whether
the address or the secret is wrong or the mail service refused it:

```bash
kubectl exec deployment/<release>-service-platform -- node .output/commands/index.mjs send-test-mail you@example.com
```

**Watch it.** Without mails nobody without single sign-on signs in, so turn on the alerts with the Prometheus
Operator:

```yaml
service-platform:
  metrics:
    serviceMonitor:
      enabled: true
    prometheusRule:
      enabled: true
      labels: { release: kube-prometheus-stack } # whatever your Prometheus selects rules by
```

| Alert                     | Fires when                                                                                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FundusMailQueueLagging`  | the oldest waiting mail is older than `mailLagSeconds` (120) for `mailLagFor` (1m): about 4 minutes after a sign-in code was written, before it expires after 10                   |
| `FundusMailsLost`         | a mail was refused for good, expired or unreadable in the last `mailLostWindow` (15m)                                                                                              |
| `FundusSignInCodesUsedUp` | a sign-in code was withheld in the last 15 minutes because `rateLimits.signInCodesPerDay` is reached, which the sign-in does not say; known browsers and operators still get codes |

Both read the platform's metrics (the service README lists them), and the log of the platform names every mail refused
or expired by its id and kind, never by its recipient. With the defaults, keep the scrape interval at 30 seconds or
less.

## Adding a product

A product is an entry under `service-platform.products`, keyed by its slug. Every product listed is installed and, on a
platform without operators, enabled for the tenant at each start. Secrets come from Secrets by `secretRef`; the chart
turns them into variables `FUNDUS_PRODUCT_<SLUG>_SECRET` and references to them.

```yaml
service-platform:
  products:
    example:
      origin: https://fundus-fundus-example:3000
      secretRef: { name: example-platform-credentials, key: client-secret }
```

## Adding an internal subscriber

An internal subscriber is a service of the installation that reacts to the events of every tenant, by event type
alone, whether or not it is a product: the gateway, `service-operator`, or a product that wants to hear of
`platform.user.deleted`. It is an entry under `service-platform.internalSubscribers`, keyed by its name. The signing secret
(`whsec_<base64 of at least 24 bytes>`) comes from a Secret by `secretRef`; the chart turns it into a variable
`FUNDUS_SUBSCRIBER_<NAME>_SECRET` and a reference to it. The URL is posted to from the platform directly, not
through the proxy, so it may be any address.

```yaml
service-platform:
  internalSubscribers:
    example:
      url: https://fundus-fundus-example:3000/webhooks/platform
      eventTypes: ["platform.user.deleted", "platform.product.*", "platform.tenant.purge_due"]
      secretRef: { name: example-platform-credentials, key: webhook-secret }
```

Removing a product from the list deletes what the platform stores about it a few minutes later: who holds its
permissions, its relationships and the rights of its service account. This cannot be undone; a product that is added
again starts without them. The data in the product's own database stays until you delete it.

A tenant is deleted for good only after every product of `service-platform.products` has confirmed that it deleted its data, so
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
  every product under its own `fundus-platform.service-platform.products`. The
  map lets several values files of the bundle add products one by one.

```yaml
# Chart.yaml of fundus-example
dependencies:
  - name: fundus-platform
    version: ~0.23.0
    repository: oci://ghcr.io/funduslabs/charts
    condition: fundus-platform.enabled
```

```yaml
# values.yaml of fundus-example
fundus-platform:
  enabled: true
  service-platform:
    products:
      example:
        origin: https://fundus-fundus-example:3000 # the product's Service in the release fundus
        secretRef: { name: example-platform-credentials, key: client-secret }
    config:
      sections:
        products:
          example: {} # the product's own section of fundus.config.yaml
```

The product's containers mount the ConfigMap `<release>-fundus-config` at `/etc/fundus/fundus.config.yaml`, reach the
platform at `https://<release>-service-platform:3000` with a certificate of the internal authority, and carry the label
`app.kubernetes.io/part-of: fundus`, which the NetworkPolicies of the platform and of the proxy's way out let in.
`origin` is rendered, so it may name `{{ .Release.Name }}`. A product that keeps data in the bundled PostgreSQL labels
its pods with `postgresql.clientPodLabels`, so the NetworkPolicy lets them in; one that keeps keys in the bundled
Valkey gets an [ACL user](#valkey-users) and labels its pods with `valkey.clientPodLabels`.

### Valkey users

One Valkey per installation, an ACL user and a key prefix per service (note "Components and deployment", Data per
service). The bundled Valkey has no default user: the platform and the proxy sign in as `platform` (the
`valkey-url` of the generated Secret), and each entry of `valkey.users` is an ACL user that touches only keys of its
`keyPattern` and no pub/sub channel. Its commands start from `-@all`; `commands` adds categories and commands back.
The password comes from a Secret in the release's namespace, which must exist before Valkey starts.

```yaml
valkey:
  users:
    - name: example # not `default` or `platform`
      passwordSecret: { name: example-valkey, key: password }
      keyPattern: "example:*"
      commands: ["+@read", "+@write", "+@connection", "+@transaction", "-@dangerous", "+info"]
  clientPodLabels:
    app.kubernetes.io/name: fundus-example
```

The product reaches it at `redis://example:<password>@<release>-fundus-platform-valkey:6379` and prefixes every key
with `example:`.

**Moving from 0.61 or earlier.** The `valkey-url` of a generated Secret now names the user `platform`. Pods of the
platform and the proxy that still run with the old URL fail to sign in to the restarted Valkey; an upgrade that
changes their images replaces them anyway, otherwise run `kubectl rollout restart` on both Deployments.

**Moving from 0.22 or earlier.** The values of the platform moved under `service-platform:` (`image`, `replicaCount`,
`config`, `products`, `internalSubscribers`, `extraEnv`, …). `secrets.existingSecret` is now
`global.fundus.secretName`, `mtls.*` is `global.fundus.mtls.*` (on by default), `global.fundus.clusterNetworks` is
required, and the Service to reach from outside is `<release>-service-proxy`.

**Private registry in product CI.** Until the move to public registries, a product repository's workflow pulls the
charts and the images with `GITHUB_TOKEN`: give the job `permissions: { packages: read }`, run
`helm registry login ghcr.io` with the token, and grant the repository **Read** access to every package
(`charts/fundus-platform`, `charts/service-platform`, `charts/service-proxy`, `charts/app-platform`,
`service-platform`, `service-proxy` and `app-platform`) under _Manage Actions access_.

## Values

**The platform chart:**

| Key                                             | Default                                                              | Description                                                                                                                         |
| ----------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `global.fundus.*`                               |                                                                      | [Global values](#global-values)                                                                                                     |
| `mtls.createAuthority`                          | `true`                                                               | Create the internal authority and its Issuer ([Mutual TLS](#mutual-tls))                                                            |
| `secrets.generate`                              | `false`                                                              | Evaluation: generate the Secret; needs the bundled PostgreSQL, SpiceDB and Valkey                                                   |
| `ingress.enabled`                               | `false`                                                              | One Ingress for the tenant addresses and the operator address, to the proxy ([Tenancy and Ingress](#tenancy-and-ingress))           |
| `ingress.hosts`                                 | `[]`                                                                 | The addresses of the tenants; wildcards allowed                                                                                     |
| `ingress.className`, `ingress.annotations`      | `""`, `{}`                                                           |                                                                                                                                     |
| `ingress.tls.enabled`, `ingress.tls.secretName` | `false`, `""`                                                        | One TLS Secret for every host                                                                                                       |
| `networkPolicy.enabled`                         | `true`                                                               | Only the platform and the proxy (and SpiceDB, for PostgreSQL) reach the bundled services                                            |
| `postgresql.enabled`                            | `false`                                                              | Evaluation: bundled PostgreSQL; `image`, `persistence` (`enabled`, `size` 8Gi, `storageClass`), `clientPodLabels`, `resources`      |
| `spicedb.enabled`                               | `false`                                                              | Evaluation: bundled SpiceDB on that PostgreSQL; `image`, `resources`                                                                |
| `valkey.enabled`                                | `false`                                                              | Evaluation: bundled Valkey without a default user; `image`, `users`, `clientPodLabels`, `resources` ([Valkey users](#valkey-users)) |
| `mailpit.enabled`                               | `false`                                                              | Evaluation: bundled Mailpit for every mail; `image`, `resources`                                                                    |
| `service-smtp-mail.enabled`                     | `true`                                                               | The SMTP mail service ([Mail](#mail)); its values under `service-smtp-mail:` ([its README](../service-smtp-mail/README.md))         |
| `service-platform.mailService.url`              | `http://{{ .Release.Name }}-service-smtp-mail:3000/api/smtp-mail/v1` | The URL of the mail service the platform hands every mail to ([Mail](#mail))                                                        |
| `service-platform.mailService.secretRef`        | `{ name: "", key: mail-signing-secret }`                             | The signing secret: a key of a Secret, the installation's when `name` is empty                                                      |

**Every chart of a deployable**, under `service-platform:`, `service-proxy:` and `app-platform:`:

| Key                                               | Default                              | Description                                                            |
| ------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------- |
| `image.repository`                                | `ghcr.io/funduslabs/<deployable>`    | The image of the deployable                                            |
| `image.tag`                                       | the chart's `appVersion`             | Image tag                                                              |
| `image.digest`                                    | `""`                                 | `sha256:…`; pulls by digest when set                                   |
| `image.pullPolicy`                                | `IfNotPresent`                       |                                                                        |
| `imagePullSecrets`                                | `[]`                                 | Pull secret for ghcr.io while the images are private                   |
| `replicaCount`                                    | `2`                                  | Replicas                                                               |
| `service.type`, `service.port`                    | `ClusterIP`, `3000` (`8080` for app) |                                                                        |
| `networkPolicy.enabled`                           | `true`                               | Who reaches the deployable (below)                                     |
| `podDisruptionBudget.enabled`, `.maxUnavailable`  | `true`, `1`                          |                                                                        |
| `serviceAccount.create`, `.name`, `.annotations`  | `true`, `""`, `{}`                   | No token is mounted                                                    |
| `podAnnotations`, `podLabels`                     | `{}`                                 |                                                                        |
| `podSecurityContext`, `securityContext`           | uid 1000, read-only root, no caps    | Restricted pod security profile                                        |
| `resources`                                       | per deployable                       |                                                                        |
| `startupProbe`, `livenessProbe`, `readinessProbe` | per deployable                       | `…/health/live` and `…/health/ready` of each service, `/` for the host |
| `topologySpreadConstraints`                       | spread over nodes, soft              | Without `labelSelector`, the chart selects the deployable's pods       |
| `nodeSelector`, `tolerations`, `affinity`         | `{}`, `[]`, `{}`                     |                                                                        |
| `priorityClassName`                               | `""`                                 |                                                                        |
| `terminationGracePeriodSeconds`                   | `30` (`60` for the proxy)            |                                                                        |
| `extraVolumes`, `extraVolumeMounts`               | `[]`                                 | Extra volumes, e.g. Secrets as files                                   |
| `extraEnv`, `extraEnvFrom`                        | `[]`                                 | Extra environment (the services)                                       |

**`service-platform:`**

| Key                                | Default                                                   | Description                                                                                                                                                                                                           |
| ---------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `config.platform`                  | `operators: []`                                           | The `platform` section, merged over the chart's ([Configuration](#service-platform))                                                                                                                                  |
| `config.platform.operatorAddress`  | unset                                                     | The address of the operators; also served by the Ingress ([Tenancy and Ingress](#tenancy-and-ingress))                                                                                                                |
| `config.platform.baseDomain`       | unset                                                     | Completes the first part of a tenant's address                                                                                                                                                                        |
| `config.platform.demos.baseDomain` | unset                                                     | The domain of the demos, when they have one of their own ([Tenancy and Ingress](#tenancy-and-ingress))                                                                                                                |
| `config.platform.reservedHosts`    | `[www, mail, smtp, api, admin, operator, mailpit, smoke]` | Host names no tenant may have: labels under `baseDomain` and `demos.baseDomain` or full host names ([Tenancy and Ingress](#tenancy-and-ingress))                                                                      |
| `config.platform.privacy`          | unset                                                     | The privacy notice the mails and the sign-in link: `noticeUrls` and `controller` (`en`, `de`), `scope` `demos` (default) or `all` ([The privacy notice](../../../apps/service-platform/README.md#the-privacy-notice)) |
| `config.platform.setup`            | unset                                                     | The one tenant of a self-hosted installation ([First run](#first-run))                                                                                                                                                |
| `config.sections`                  | `{}`                                                      | Further top-level sections of `fundus.config.yaml`                                                                                                                                                                    |
| `products`                         | `{}`                                                      | Products by slug ([Adding a product](#adding-a-product))                                                                                                                                                              |
| `internalSubscribers`              | `{}`                                                      | Internal subscribers by name ([Adding an internal subscriber](#adding-an-internal-subscriber))                                                                                                                        |
| `metrics.enabled`, `metrics.port`  | `true`, `9464`                                            | The Prometheus endpoint `/metrics`, on its own port and ClusterIP Service, without authentication                                                                                                                     |
| `metrics.serviceMonitor.enabled`   | `false`                                                   | A ServiceMonitor; `interval` (`30s`) and `labels`                                                                                                                                                                     |
| `metrics.prometheusRule.enabled`   | `false`                                                   | The alerts of the mail queue ([Mail](#mail)); `labels`, `mailLagSeconds` (`120`), `mailLagFor` (`1m`), `mailLostWindow` (`15m`)                                                                                       |
| `networkPolicy.extraFrom`          | `[]`                                                      | Further peers that may reach the platform's port, besides the proxy and the installation's pods                                                                                                                       |
| `networkPolicy.metricsFrom`        | `[]`                                                      | Peers that may scrape the metrics port; empty: every peer                                                                                                                                                             |

**`service-proxy:`**

| Key                                 | Default            | Description                                                                    |
| ----------------------------------- | ------------------ | ------------------------------------------------------------------------------ |
| `config.proxy`                      | `{}`               | The `proxy` section, merged over the chart's ([Configuration](#service-proxy)) |
| `wayOut.blockedNetworks`            | `[]`               | Further networks the way out never reaches                                     |
| `wayOut.shouldBlockPrivateNetworks` | `false`            | Refuse every private address                                                   |
| `wayOut.nat64Prefixes`              | `[]`               | NAT64 prefixes of the cluster                                                  |
| `durations.*`                       | `30s`, `1m`, `75s` | `forwardTimeout`, `forwardIdleTimeout`, `eventStreamIdleTimeout`               |
| `networkPolicy.wayOutFrom`          | `[]`               | Further peers that may reach the way out, besides the installation's pods      |

`values.schema.json` of each chart checks its values; the services check their `fundus.config.yaml` when they start.

## Development

```bash
helm dependency build deploy/charts/fundus-platform
helm lint --strict deploy/charts/fundus-platform -f deploy/charts/fundus-platform/ci/evaluation-values.yaml
helm template fundus deploy/charts/fundus-platform -f deploy/charts/fundus-platform/ci/evaluation-values.yaml
```

CI lints every chart, tests the alerts and checks the rendered configurations against the services' schemas
(`.github/workflows/ci.yml`, job `chart`). It installs no chart: try a change to a template on a cluster of your own, as
in [Evaluation](#evaluation). The `version` and `appVersion` of every chart are the one version of the repository; `pnpm
changeset:version` sets them and the versions of the dependencies (`scripts/syncChartVersion.ts`), and the release
workflow pushes every chart to `oci://ghcr.io/funduslabs/charts` with the images of that version. It signs every image
and chart it pushes, with its provenance (`scripts/signArtifact.sh`, [Verify the signatures](#verify-the-signatures)). A
change to a chart is released with the next version of the repository: add a changeset for its deployable (for this
chart, `@fundusstack/service-platform`). The charts of the deployables are kept in `charts/` by `helm dependency build`,
which is never committed.
