# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
#
# The image of app-platform: the build of the host, served as static files.
# Built from the repository root:
#
#   docker build -f apps/app-platform/Dockerfile -t app-platform .
#
# It serves port 8080 with @fundusstack/server-sdk/static: plain HTTP with the
# image's own fundus.config.yaml, mutual TLS with the internal authority when
# the installation mounts one whose section `appPlatform` names TLS files.
# The Content Security Policy and its nonce are set by service-proxy, which
# forwards the page.

# Tag and digest; Renovate updates both.
ARG NODE_IMAGE=node:24.24.0-alpine3.25@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4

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
    pnpm install --frozen-lockfile --filter "@fundusstack/app-platform..." --filter "@fundusstack/server-sdk..."
RUN pnpm --filter @fundusstack/app-platform run build \
  && pnpm --filter @fundusstack/server-sdk run build:bundle

# Set up like the node image, on the current Alpine release: Node.js runs
# the bundled @fundusstack/server-sdk/static, nothing else is installed.
FROM ${NODE_IMAGE}
# Version labels (OCI image spec), set by the release build.
ARG VERSION=0.0.0-dev
ARG REVISION=unknown
ARG CREATED=unknown
LABEL org.opencontainers.image.title="app-platform" \
      org.opencontainers.image.description="The host app of the Fundus platform, served as static files." \
      org.opencontainers.image.source="https://github.com/funduslabs/fundus-stack" \
      org.opencontainers.image.url="https://github.com/funduslabs/fundus-stack/tree/main/apps/app-platform" \
      org.opencontainers.image.licenses="Apache-2.0" \
      org.opencontainers.image.vendor="Fundus" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.revision="${REVISION}" \
      org.opencontainers.image.created="${CREATED}"
# Security fixes of Alpine reach its packages before a new node image; take them.
RUN apk upgrade --no-cache
# The runtime needs node only: no package managers in the image.
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx \
      /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-* \
  && mkdir -p /etc/fundus \
  && printf 'appPlatform: {}\n' > /etc/fundus/fundus.config.yaml
ENV NODE_ENV=production \
    FUNDUS_CONFIG=/etc/fundus/fundus.config.yaml \
    FUNDUS_VERSION=${VERSION}
WORKDIR /app
COPY --from=build /repo/packages/server-sdk/bundle/static.js ./static-server.js
COPY apps/app-platform/serve.mjs ./serve.mjs
COPY --from=build /repo/apps/app-platform/dist /srv
# The `node` user of the base image, by id so that runtimes can verify it
# is not root.
USER 1000:1000
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD ["node", "/app/serve.mjs", "health"]
CMD ["node", "/app/serve.mjs"]
