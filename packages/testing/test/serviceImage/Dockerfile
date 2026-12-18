# syntax=docker/dockerfile:1
# A service for the tests of the image helpers: answers its liveness path,
# serves the file `SERVED_FILE` and exits with code 3 when `FAIL` is set. Its
# health check, like a service's, passes only while the server runs.
FROM node:24.24.0-alpine3.25@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4
WORKDIR /app
COPY server.mjs ./
USER 1000:1000
HEALTHCHECK --interval=1s CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/health/live" || exit 1
CMD ["node", "server.mjs"]
