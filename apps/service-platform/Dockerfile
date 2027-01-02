# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
#
# The image service-platform: the service alone, without the host page,
# which service-proxy forwards to the image of app-platform. Built from the
# repository root:
#
#   docker build -f apps/service-platform/Dockerfile -t service-platform .
#
# The image holds no installation configuration: mount
# fundus.config.yaml at /etc/fundus/fundus.config.yaml (or set
# FUNDUS_CONFIG) and pass its secrets as environment variables.

# Tag and digest; Renovate updates both.
ARG NODE_IMAGE=node:24.24.0-alpine3.25@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4

# The build output is plain JavaScript (no native modules), so it is built
# once on the build machine's platform for every target platform.
FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS build
ENV CI=true HUSKY=0
WORKDIR /repo
# pnpm in the version of `packageManager` in package.json.
RUN corepack enable
COPY . .
# Every @fundusstack package the service uses comes from this workspace, so
# the install needs no registry token.
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter "@fundusstack/service-platform..."
# Packages export `src/`, so the Nitro build of the service is all there is
# to build; `.output/` bundles every dependency of the service.
RUN pnpm --filter @fundusstack/service-platform run build

FROM ${NODE_IMAGE}
# Version labels (OCI image spec), set by the release workflow.
ARG VERSION=0.0.0-dev
ARG REVISION=unknown
ARG CREATED=unknown
LABEL org.opencontainers.image.title="service-platform" \
      org.opencontainers.image.description="The Fundus platform: identity, tenants, authorisation API, registry, proxy, webhooks and realtime events." \
      org.opencontainers.image.source="https://github.com/funduslabs/fundus-stack" \
      org.opencontainers.image.url="https://github.com/funduslabs/fundus-stack/tree/main/apps/service-platform" \
      org.opencontainers.image.licenses="Apache-2.0" \
      org.opencontainers.image.vendor="Fundus" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.revision="${REVISION}" \
      org.opencontainers.image.created="${CREATED}"
# Security fixes of Alpine reach its packages before a new node image; take them.
RUN apk upgrade --no-cache
# The runtime needs node only: no package managers in the image.
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx \
      /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-*
ENV NODE_ENV=production \
    PORT=3000 \
    FUNDUS_CONFIG=/etc/fundus/fundus.config.yaml
WORKDIR /app
# Owned by root and read-only for the service user; migrations are read
# from the working directory.
COPY --from=build /repo/apps/service-platform/.output ./.output
COPY --from=build /repo/apps/service-platform/migrations ./migrations
# The `node` user of the base image, by id so that runtimes can verify it
# is not root.
USER 1000:1000
EXPOSE 3000
# Ready once migrated, the manifests read and the SpiceDB schema written.
# Over HTTPS with `platform.http.tls`, whose health checks need no client
# certificate; the probe asks its own process, so it checks no certificate.
HEALTHCHECK --interval=10s --timeout=3s --start-period=30s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/api/platform/v1/health/ready" \
    || wget -q --no-check-certificate -O /dev/null "https://127.0.0.1:${PORT}/api/platform/v1/health/ready" || exit 1
CMD ["node", "--enable-source-maps", ".output/server/index.mjs"]
