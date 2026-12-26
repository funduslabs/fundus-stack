// Runs the image of app-platform (see Dockerfile): the build of the host in
// /srv, served by @fundusstack/server-sdk/static, which ./static-server.js bundles.
// The section `appPlatform` of fundus.config.yaml adds the TLS files of
// mutual TLS with the internal authority; the image's own file has none.
// `node serve.mjs health` is the health check of the image.
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { runStaticServer } from "./static-server.js";

const port = 8080;

if (process.argv[2] === "health") {
  // The health check needs no client certificate; the server's certificate is
  // not checked, as it names the Service, not 127.0.0.1.
  const probe = (request, options) =>
    new Promise((resolve) => {
      const sent = request(`${options.scheme}://127.0.0.1:${port}/health/live`, options.tls, (response) => {
        response.resume();
        resolve(response.statusCode === 200);
      });
      sent.once("error", () => resolve(false));
      sent.end();
    });
  const isLive =
    (await probe(httpsRequest, { scheme: "https", tls: { rejectUnauthorized: false } })) ||
    (await probe(httpRequest, { scheme: "http", tls: {} }));
  process.exit(isLive ? 0 : 1);
}

const started = await runStaticServer({
  section: "appPlatform",
  defaults: { directory: "/srv", fallback: "index.html", immutablePrefix: "/static/", port },
  service: { name: "app-platform", version: process.env.FUNDUS_VERSION ?? "0.0.0-dev" },
});
if (!started.isOk) {
  process.stderr.write(`${started.error.detail}\n`);
  process.exit(1);
}
