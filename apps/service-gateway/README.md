# service-gateway

The single entry point of an installation (policy § 9.1, § 9.5; note "API gateway" in the vault). Every request
from outside passes it, and `service-platform` is reachable from it alone. It is a Nitro service of our own, not an
existing proxy. The image is `fundus-gateway`.

## What it does

| Request                                                                               | Answer                                                                                                                                                                   |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /health/live`, `GET /health/ready`, `GET /version`                               | its own: ready when `service-platform` answers its readiness check                                                                                                       |
| `/api/<slug>/…` of a product (every slug but `platform`)                              | refused with `400` when the path as sent is not in normalized form; otherwise admitted by `service-platform`, then forwarded to the product with its JWT as bearer token |
| everything else: `/api/platform/…`, `/.well-known/…`, the host page, the module files | forwarded to `service-platform` unchanged                                                                                                                                |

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
- **State.** None: the gateway holds only its configuration.

Every answer it forwards carries `Via: 1.1 fundus-gateway`.

Later tickets move the rest of the entry point here: tenant resolution (FUN-168), the exchange of sessions and
tokens for JWTs also for `service-platform` (FUN-189), rate limits (FUN-162), the access log with path templates
(FUN-160), the module proxy and the CSP (FUN-157), mTLS (FUN-154) and the way out for calls to customer URLs
(FUN-191).

## Latency

A forwarded request to a local echo server (Node 24, one process each, keep-alive) took 0.12 ms at the median and 0.46 ms
at p99 through the gateway, against 0.03 ms and 0.08 ms direct: about 0.1 ms added at one request at a time, about
0.3 ms at eight at once. A call to a product adds one more hop, the admission at `service-platform`. The CI
measurement is FUN-165.

## Configuration

The section `gateway` of `fundus.config.yaml` (`FUNDUS_CONFIG`, see `fundus.config.yaml` in this folder):

| Key                            | Default | Meaning                                                           |
| ------------------------------ | ------- | ----------------------------------------------------------------- |
| `platformUrl`                  | —       | Base URL of `service-platform`, e.g. `http://platform:3000`       |
| `logLevel`                     | `info`  | Minimum level of the JSON log lines                               |
| `http.trustedProxies`          | `[]`    | Addresses whose `X-Forwarded-For` names the client                |
| `durations.forwardTimeout`     | `30s`   | Time for status and headers of an answer (at most `4m`)           |
| `durations.forwardIdleTimeout` | `1m`    | Silence after which a streamed answer is closed (at most `4m`)    |
| `durations.readinessTimeout`   | `2s`    | Time `service-platform` has to answer the readiness check         |
| `telemetry`                    | off     | OTLP export and the Prometheus endpoint, as in `service-platform` |

## Tests

The Cucumber features of `service-platform` run through the gateway: the test environment starts the platform on a
port of its own and the gateway on the public port, and every scenario sends its requests to the gateway
(`apps/service-platform/features/flows/productProxy.feature` covers product calls, streams and timeouts).

## Commands

```bash
pnpm --filter @fundusstack/service-gateway build
pnpm --filter @fundusstack/service-gateway start
docker build -f apps/service-gateway/Dockerfile -t fundus-gateway .
```
