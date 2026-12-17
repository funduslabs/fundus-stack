---
"@fundusstack/service-platform": minor
---

**Breaking:** the image `service-platform` no longer contains the build of `app-platform`, so no image contains the build of another. `service-platform` still serves the host page until the gateway forwards it to `app-platform`, but only from the folder `FUNDUS_APP_PLATFORM_DIR` (`/app/app-platform`). Without a build there it serves no host page: the sign-in screens and the administration are gone, while the API keeps working.

Every setup that runs the platform image alone, such as a product's Compose setup, chart, e2e setup or demo, must put the build there. Use the image `ghcr.io/funduslabs/app-platform` of the same release, for example `0.12.0` with `service-platform` `0.22.0`:

- **Charts:** use the platform chart `fundus-platform`. Its `service-platform` chart copies the build from the app-platform image in an init container (`service-platform.hostPage.image`). A chart of your own does the same: an init container of the app-platform image runs `cp -R /srv/. /app/app-platform/` into an `emptyDir` that the platform container mounts read-only at `/app/app-platform`.
- **Compose:** a one-shot service of the app-platform image, running as root, copies `/srv/.` into a named volume. The platform waits for it (`condition: service_completed_successfully`) and mounts the volume read-only at `/app/app-platform`, as the service `host-page` in `deploy/compose/compose.yaml` does.
