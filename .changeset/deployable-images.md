---
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
"@fundusstack/app-platform": minor
---

**Breaking:** every deployable is published as an image named after it, one tag per version: `ghcr.io/funduslabs/service-platform` (was `ghcr.io/funduslabs/fundus-platform`), `ghcr.io/funduslabs/service-gateway` and `ghcr.io/funduslabs/app-platform`, each with `<major>.<minor>` and `latest` aliases. New versions of the platform appear only under `service-platform`; the versions already published as `fundus-platform` stay as they are, and none is added there. A consumer that pins `fundus-platform` (Compose `FUNDUS_PLATFORM_IMAGE`, the chart's `image.repository`, CI) changes the name together with the version.
