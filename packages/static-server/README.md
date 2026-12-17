# @fundusstack/static-server

The server of the images that serve a build as static files: the host
`app-platform` and the modules of products. It serves only mutual TLS with the
internal authority of the installation when it has TLS files, reads renewed
files without a restart (`@fundusstack/mtls`), and answers the health checks
of the kubelet without a client certificate.

| Export                     | Purpose                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `staticServerConfigSchema` | zod schema of its section of `fundus.config.yaml`: `directory`, `port`, `fallback`, `immutablePrefix`, `tls` |
| `startStaticServer`        | Starts the server for a configuration; `invalid_config` when the TLS files cannot be read                    |
| `runStaticServer`          | The main function of an image: reads its section over the image's defaults, starts, stops on `SIGTERM`       |
| `answerOf`                 | What the server answers to a path, without a server: for tests and other servers                             |
| Types                      | `IStaticServerConfig`, `IStartStaticServerArgs`, `IStaticServer`, `IStaticAnswer`                            |

## Answers

- **Files** of the build other than HTML, with the media type of their extension, `X-Content-Type-Options: nosniff`,
  an `ETag` and `Last-Modified` (`304` when the client has the file). Below `immutablePrefix` (`/static/`)
  `Cache-Control: public, max-age=31536000, immutable`, as their names carry a hash; else `no-cache`.
- **A missing file** with an extension below `immutablePrefix` is `404`. Every other path is the app shell
  `fallback` (`index.html`) with `no-store`, so the router of the app handles it; without `fallback` it is `404`.
- A path that leaves the directory, also percent-encoded, is `400`; a method but `GET` and `HEAD` is `405`.
- **Mutual TLS.** With `tls` it serves only HTTPS, asks every client for a certificate of the authority of
  `authorityFile` and answers `403` to a client without one, but `/health/live` and `/health/ready`, which the kubelet
  probes without a certificate. Without `tls` it serves plain HTTP, for development.

It logs nothing per request: the gateway writes the one access log of the installation.

## In an image

`pnpm --filter @fundusstack/static-server build:bundle` writes `bundle/index.js` with every dependency, so the image
needs Node.js alone. The image's start file calls `runStaticServer` with the section and the image's own settings:

```js
import { runStaticServer } from "./static-server.js";

const started = await runStaticServer({
  section: "appPlatform",
  defaults: { directory: "/srv", fallback: "index.html", immutablePrefix: "/static/", port: 8080 },
  service: { name: "app-platform", version: process.env.FUNDUS_VERSION ?? "0.0.0-dev" },
});
if (!started.isOk) process.exit(1);
```

```yaml
# fundus.config.yaml that an installation mounts
appPlatform:
  tls:
    certificateFile: /etc/fundus-tls/tls.crt
    privateKeyFile: /etc/fundus-tls/tls.key
    authorityFile: /etc/fundus-tls/ca.crt
```
