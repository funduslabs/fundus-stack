---
"@fundusstack/service-gateway": minor
"@fundusstack/service-platform": minor
---

`service-gateway` serves the files of modules (`FUN-157`, part A): `/_modules/<slug>/<path>` comes from the module's
server, for the user session of the tenant of the host, for every module of the tenant's module list, customer modules
included (with the tenant's client certificate, behind the address guard of the way out). The gateway checks no
permission, version or license. The entry and every other file without a content hash in its name are fetched every
time, so a new build is live on the next page load; a file with one is kept in Valkey per tenant and module.
`service-platform` no longer serves module files (`moduleAssetsMiddleware` and `serveModuleAsset` are removed), and its
unused `durations.proxyTimeout` and `durations.proxyIdleTimeout` are gone.
