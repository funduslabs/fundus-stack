# syntax=docker/dockerfile:1
#
# The image of app-platform: the build of the host, served as static files.
# Built from the repository root:
#
#   docker build -f apps/app-platform/Dockerfile -t app-platform .
#
# It serves plain HTTP on port 8080 and holds no configuration. The Content
# Security Policy and its nonce are set by whoever forwards the page.

# Tag and digest; Renovate updates both.
ARG NODE_IMAGE=node:24.24.0-alpine3.25@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4
ARG CADDY_BUILDER_IMAGE=caddy:2.11.9-builder-alpine@sha256:9b3b78b3c3217d80a9c3b1ed0bef225f88a08b13b6ab49d2acb9c25236ce2d8b
ARG ALPINE_IMAGE=alpine:3.25.0@sha256:69447917796609cfd4bc55d0e4989e311549510ca3c5ee4eb768e25dce5f78bc

# The build output is static files, so it is built once on the build
# machine's platform for every target platform.
FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS build
ENV CI=true HUSKY=0
WORKDIR /repo
# pnpm in the version of `packageManager` in package.json.
RUN corepack enable
COPY . .
# Every @fundusstack package the host uses comes from this workspace, so the
# install needs no registry token.
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter "@fundusstack/app-platform..."
RUN pnpm --filter @fundusstack/app-platform run build

# Caddy built from source: the binary of the caddy image carries Go modules
# with known vulnerabilities, which the image scan in CI rejects. Each
# --replace raises one to the version that fixes it; drop it once Caddy
# requires that version itself.
FROM ${CADDY_BUILDER_IMAGE} AS caddy
# Without the file capability the builder image sets by default.
ENV XCADDY_SETCAP=0
RUN xcaddy build v2.11.9 --output /usr/bin/caddy \
      --replace golang.org/x/net=golang.org/x/net@v0.64.0 \
      --replace github.com/klauspost/compress=github.com/klauspost/compress@v1.20.2

# Set up like the caddy image, on the current Alpine release.
FROM ${ALPINE_IMAGE}
# Version labels (OCI image spec), set by the release build.
ARG VERSION=0.0.0-dev
ARG REVISION=unknown
ARG CREATED=unknown
LABEL org.opencontainers.image.title="app-platform" \
      org.opencontainers.image.description="The host app of the Fundus platform, served as static files." \
      org.opencontainers.image.source="https://github.com/funduslabs/fundusstack" \
      org.opencontainers.image.url="https://github.com/funduslabs/fundusstack/tree/main/apps/app-platform" \
      org.opencontainers.image.licenses="Apache-2.0" \
      org.opencontainers.image.vendor="Fundus" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.revision="${REVISION}" \
      org.opencontainers.image.created="${CREATED}"
RUN apk add --no-cache ca-certificates mailcap \
  && mkdir -p /config/caddy /data/caddy /etc/caddy /srv
ENV XDG_CONFIG_HOME=/config XDG_DATA_HOME=/data
# The port is unprivileged: without a file capability the binary also
# starts where all capabilities are dropped.
COPY --from=caddy /usr/bin/caddy /usr/bin/caddy
COPY apps/app-platform/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/apps/app-platform/dist /srv
WORKDIR /srv
USER 1000:1000
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
