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
ARG NODE_IMAGE=node:24.23.0-alpine3.24@sha256:da569d43a16b0fb87cfd57abdbf55e8bf7175a19683ebca4328bbddb68061a4c
ARG CADDY_IMAGE=caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0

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

FROM ${CADDY_IMAGE}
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
# The port is unprivileged: without its file capability the binary also
# starts where all capabilities are dropped.
RUN setcap -r /usr/bin/caddy
COPY apps/app-platform/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/apps/app-platform/dist /srv
USER 1000:1000
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
