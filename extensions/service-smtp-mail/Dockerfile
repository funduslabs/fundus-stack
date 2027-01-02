# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
#
# The image service-smtp-mail: the SMTP mail service, an open-source
# extension that hands the system mails of the platform to a mail server.
# Built from the repository root:
#
#   docker build -f extensions/service-smtp-mail/Dockerfile -t service-smtp-mail .
#
# The image holds no installation configuration: mount
# fundus.config.yaml at /etc/fundus/fundus.config.yaml (or set
# FUNDUS_CONFIG).

# Tag and digest; Renovate updates both.
ARG NODE_IMAGE=node:24.24.0-alpine3.25@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4

# The build output is plain JavaScript (no native modules), so it is built
# once on the build machine's platform for every target platform.
FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS build
ENV CI=true HUSKY=0
WORKDIR /repo
RUN corepack enable
COPY . .
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter "@fundusstack/ext-service-smtp-mail..."
# `.output/` bundles every dependency of the service.
RUN pnpm --filter @fundusstack/ext-service-smtp-mail run build

FROM ${NODE_IMAGE}
# Version labels (OCI image spec), set by the release workflow.
ARG VERSION=0.0.0-dev
ARG REVISION=unknown
ARG CREATED=unknown
LABEL org.opencontainers.image.title="service-smtp-mail" \
      org.opencontainers.image.description="The SMTP mail service of Fundus: takes the system mails of the platform and hands them to a mail server over SMTP." \
      org.opencontainers.image.source="https://github.com/funduslabs/fundus-stack" \
      org.opencontainers.image.url="https://github.com/funduslabs/fundus-stack/tree/main/extensions/service-smtp-mail" \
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
COPY --from=build /repo/extensions/service-smtp-mail/.output ./.output
# The `node` user of the base image, by id so that runtimes can verify it
# is not root.
USER 1000:1000
EXPOSE 3000
# Ready once it has read its configuration and listens.
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/api/smtp-mail/v1/health/ready" || exit 1
CMD ["node", "--enable-source-maps", ".output/server/index.mjs"]
