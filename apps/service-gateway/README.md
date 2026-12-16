# service-gateway

The single entry point of an installation (policy § 9.1, § 9.5; note "API gateway" in the vault). Every request
from outside passes it, and `service-platform` is reachable from it alone. It is a Nitro service of our own, not an
existing proxy. The image is `fundus-gateway`.

## What it does

| Request                                                                             | Answer                                                                                                                                                                   |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /health/live`, `GET /health/ready`, `GET /version`                             | its own: ready when `service-platform` answers its readiness check                                                                                                       |
| `/api/<slug>/…` of a product (every slug but `platform`)                            | refused with `400` when the path as sent is not in normalized form; otherwise admitted by `service-platform`, then forwarded to the product with its JWT as bearer token |
| `/api/platform/…`, an operation outside the authorisation server                    | forwarded to `service-platform` with a platform JWT instead of the session cookie or opaque token ([below](#credentials))                                                |
| everything else: the authorisation server, `/.well-known/…`, the host page, modules | forwarded to `service-platform` unchanged                                                                                                                                |
| a write with a session cookie whose `Origin` is not the requested host              | `403` `forbidden`, before anything else (policy § 9.4 (2))                                                                                                               |

## Credentials

On an operation of `/api/platform/…` that accepts a session cookie, a service account's access token and a JWT alike,
the gateway replaces the credential (policy § 9.5 (2)): it asks `service-platform` for a platform JWT (`GET` with
`X-Fundus-Lookup: exchange` and `X-Fundus-Admission: 1`, both headers of the gateway alone) and sends that as the bearer
token. No session cookie and no opaque token goes on, also when none authenticates anybody: the platform then answers as
to a request without a credential. A JWT of a service stays. Which operations these are the gateway reads from the
platform's OpenAPI document (`/.well-known/fundus-openapi/v1`, again every minute).

Unchanged, as before: the operations of the authorisation server (`sessionCookie` or `oauthAccessToken` alone), the
operations for operators, the public ones, and those the document marks `x-fundus-credential: forwarded` because they
need the session itself (the sessions of a user, the event stream). The JWT never reaches a client: the gateway removes
both headers from every request of a client, and the platform exchanges only with `platform.http.behindGateway: true`.
Without that setting the gateway forwards the credential unchanged, as to the operations above.

**Cache.** The JWT is kept in the Valkey of `valkey.url` for at most 55 seconds, under the hash of the credential, for
one kind of credential, host and receiver. The platform deletes it when it revokes the session or token (sign-out,
"sign out everywhere", deactivation, suspension, a new tenant address, a revoked client secret), and refuses the entry
for 70 seconds so that one written meanwhile is not used.

**How fast a revoked credential is refused.** With the next request. A deactivated user or service account is refused
with the next request also without the cache, as the platform checks it on every one. Only if Valkey cannot be written
when the credential is revoked, or a session ends by expiry, does the cached JWT live on: at most 65 seconds (60 seconds
of validity and 5 of clock tolerance). A JWT of a product that was already issued ends the same way.

## Forwarding

- **Admission.** For a call to a product the gateway sends `service-platform` the request it received, without the
  body, with the header `X-Fundus-Admission: 1`. The platform resolves the tenant from the host, authenticates the
  credential, checks that the product is enabled for the tenant, applies the rate limits and mints the product JWT
  (`aud` the product, 60 s). It answers `200` with `{ base, path, token }`; every other answer (`401`, `404`, `429`,
  `503`) is the answer to the client. The cookie and the credential of the client never reach the product.
- **No permission check.** The gateway and the platform's admission check no permission. A product checks
  `<slug>.use` and the permission of every route itself (§ 9.8 (7)).
- **Streaming.** Request and answer are streamed in both directions: server-sent events and the streams of the MCP
  protocol pass through. Only the status and headers must arrive within `durations.forwardTimeout`; a streamed
  answer has no total limit and is closed after `durations.forwardIdleTimeout` of silence; a client that goes away
  cancels the request to the service. A service that cannot be reached is `502`, one that is too slow `504`.
- **Trace and request id.** The gateway takes the request id and `traceparent` of the client or creates them,
  passes them on and returns `X-Request-Id` and `traceresponse`.
- **State.** None of its own: what it keeps (the platform's operations, the exchanged JWTs) it can get again.

Every answer it forwards carries `Via: 1.1 fundus-gateway`.

## Mutual TLS

With `tls` (`certificateFile`, `privateKeyFile`, `authorityFile`, `reloadInterval`; `tlsFilesSchema` of
[`@fundusstack/mtls`](../../packages/mtls/README.md)) every connection to `service-platform` and to a product is mutual
TLS: the gateway presents its certificate of the internal authority and accepts a server only with a certificate of that
authority for the host name of its address, not for the `Host` of the client, which it keeps for the platform. It
refuses every `http:` address with `502` before it sends anything, and `platformUrl` must then be `https:`: there is no
fallback to plain HTTP. Renewed files are used for new connections within `reloadInterval`, while running requests
and streams finish on the old ones. Without `tls` the gateway logs a warning at start that these connections are not
encrypted. The compose setup runs with it (`deploy/compose/`, README: Mutual TLS).

Later tickets move the rest of the entry point here: tenant resolution (FUN-168), the exchange for the operations for
operators and public operations of products (the rest of FUN-189), rate limits (FUN-162), the access log with path templates
(FUN-160), the module proxy and the CSP (FUN-157), the client certificates of tenants and the customer services
(FUN-154, part B) and the way out for calls to customer URLs (FUN-191).

## Customer services

A call to `/api/x-<name>/…` is admitted by `service-platform` like a call to a product; the answer names the customer
service the tenant of the host registered (`404` for any other slug, also one of another tenant), its tenant and the
authority of its server certificate. The gateway then reaches it over mutual TLS with a client certificate of the
tenant's own authority (`src/transport/createTenantTransport.ts`):

- **Keys stay here.** Every replica creates its own key per tenant at the first call and has the platform sign a
  request for it (`POST /_internal/client-certificates` over mutual TLS with the gateway's certificate, with
  `X-Fundus-Admission: 1`). The key is never stored or sent. Clients get `404` for `/_internal/…`.
- **Renewal.** After two thirds of its life (`durations.tenantClientCertificate` of the platform, `1d`) the
  certificate is renewed with a new key while the old one is still used, so no request waits.
- **Pools.** One agent per tenant, server authority and certificate: a connection never carries the certificate of
  another tenant, and requests on an older certificate finish before its agent closes.
- **The server.** Trusted only with the authority the registration names; the JWT's `aud` is the slug.

It needs `tls`: without it a call to a customer service is `502`.

## Latency

A forwarded request to a local echo server (Node 24, one process each, keep-alive) took 0.12 ms at the median and 0.46 ms
at p99 through the gateway, against 0.03 ms and 0.08 ms direct: about 0.1 ms added at one request at a time, about
0.3 ms at eight at once. A call to a product adds one more hop, the admission at `service-platform`. The CI
measurement is FUN-165.

## Configuration

The section `gateway` of `fundus.config.yaml` (`FUNDUS_CONFIG`, see `fundus.config.yaml` in this folder):

| Key                            | Default | Meaning                                                            |
| ------------------------------ | ------- | ------------------------------------------------------------------ |
| `platformUrl`                  | —       | Base URL of `service-platform`, e.g. `http://platform:3000`        |
| `valkey.url`                   | —       | The platform's Valkey; without it no exchanged JWT is cached       |
| `logLevel`                     | `info`  | Minimum level of the JSON log lines                                |
| `http.trustedProxies`          | `[]`    | Addresses whose `X-Forwarded-For` names the client                 |
| `durations.forwardTimeout`     | `30s`   | Time for status and headers of an answer (at most `4m`)            |
| `durations.forwardIdleTimeout` | `1m`    | Silence after which a streamed answer is closed (at most `4m`)     |
| `durations.readinessTimeout`   | `2s`    | Time `service-platform` has to answer the readiness check          |
| `telemetry`                    | off     | OTLP export and the Prometheus endpoint, as in `service-platform`  |
| `tls`                          | off     | Mutual TLS to the platform and the products ([above](#mutual-tls)) |

## Tests

The Cucumber features of `service-platform` run through the gateway: the test environment starts the platform on a
port of its own and the gateway on the public port, and every scenario sends its requests to the gateway
(`apps/service-platform/features/flows/productProxy.feature` covers product calls, server-sent events, an MCP call over
Streamable HTTP and timeouts; `internalMtls.feature` a gateway and a platform with mutual TLS).

## Commands

```bash
pnpm --filter @fundusstack/service-gateway build
pnpm --filter @fundusstack/service-gateway start
docker build -f apps/service-gateway/Dockerfile -t fundus-gateway .
```
