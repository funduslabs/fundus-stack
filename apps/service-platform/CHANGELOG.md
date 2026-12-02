# @funduslabs/service-platform

## 0.1.0

### Minor Changes

- d5e760f: The image `fundus-platform` (`apps/service-platform/Dockerfile`): non-root, with a health check on `/health/ready` and OCI version labels, published to `ghcr.io/funduslabs/fundus-platform` for every version of service-platform (ADR 0017). `deploy/compose/` runs it for local product development.

### Patch Changes

- Updated dependencies [3538908]
- Updated dependencies [db9e013]
- Updated dependencies [ac1d784]
  - @funduslabs/authz@0.1.1
  - @funduslabs/config@0.1.1
  - @funduslabs/core@0.1.1
  - @funduslabs/events-server@0.2.1
  - @funduslabs/secrets@0.3.0
  - @funduslabs/server@0.3.0
