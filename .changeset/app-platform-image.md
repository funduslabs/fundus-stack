---
"@funduslabs/app-platform": minor
"@funduslabs/service-platform": patch
---

The host app is renamed from `module-platform` to `app-platform` and has its own
image, which serves its build as static files. The image `fundus-platform` still
serves the host page; the variable naming its directory is now
`FUNDUS_APP_PLATFORM_DIR` (before `FUNDUS_MODULE_PLATFORM_DIR`).
