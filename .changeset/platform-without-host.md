---
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
---

`service-platform` no longer serves the host page (`FUN-157`, part C): `hostPageMiddleware` and the variable
`FUNDUS_APP_PLATFORM_DIR` are gone, and its image and chart hold no build of `app-platform` (the chart's `hostPage`
values are removed). `service-gateway` requires `appPlatformUrl` and is ready only while `app-platform` answers, so
`app-platform` runs first. The charts set `appPlatformUrl` to the Service of `app-platform`; Compose runs
`app-platform` on its own network with the gateway, before the gateway.
