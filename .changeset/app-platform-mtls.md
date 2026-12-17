---
"@fundusstack/app-platform": minor
"@fundusstack/service-gateway": minor
---

`app-platform` serves the host page over mutual TLS with the internal authority (`FUN-157`, part D).
`@fundusstack/static-server` replaces Caddy in its image, with the same rules for the files: only HTTPS when TLS files
are configured, `403` without a client certificate of the internal
authority but the health checks, and renewed files read without a restart. The image reads the section `appPlatform`
of `fundus.config.yaml`; its chart issues a certificate of the internal authority and probes over HTTPS. With `tls`,
`service-gateway` requires an `https:` `appPlatformUrl` and reaches `app-platform` over its internal mutual TLS, so no
connection of the gateway is plaintext. Compose issues a certificate for `app-platform` too
(`./generate-certificates.sh`).
