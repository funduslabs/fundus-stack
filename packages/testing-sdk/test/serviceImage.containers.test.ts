import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Network, type StartedNetwork } from "testcontainers";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  buildServiceImage,
  findFreePort,
  networkAliasOf,
  removeServiceImage,
  runServiceCommand,
  startServiceContainer,
} from "@fundusstack/testing-sdk/environment";

/** Building the image and starting containers can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 180_000;

/** The folder of the test service's Dockerfile. */
const context = fileURLToPath(new URL("serviceImage/", import.meta.url));

const tag = `fundus-test/service-image:${process.pid}`;
const runDirectory = mkdtempSync(join(tmpdir(), "fundus-service-image-"));
const servedFile = join(runDirectory, "served.txt");
let network: StartedNetwork;

beforeAll(async () => {
  writeFileSync(servedFile, "served from the host");
  network = await new Network().start();
  await buildServiceImage({ dockerfile: join(context, "Dockerfile"), context, tag });
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await network?.stop();
  await removeServiceImage(tag);
}, CONTAINER_TIMEOUT);

describe("buildServiceImage", () => {
  it(
    "fails with the output of the build",
    async () => {
      const dockerfile = join(runDirectory, "Dockerfile");
      writeFileSync(
        dockerfile,
        `${readFileSync(join(context, "Dockerfile"), "utf8")}\nRUN echo "reason of the failure" && exit 7\n`,
      );
      await expect(buildServiceImage({ dockerfile, context, tag: `${tag}-failing` })).rejects.toThrow(
        /reason of the failure[\s\S]*exit code: 7/u,
      );
    },
    CONTAINER_TIMEOUT,
  );
});

describe("startServiceContainer", () => {
  it(
    "starts the image on the network, with the files copied in and the port published",
    async () => {
      const port = await findFreePort();
      const service = await startServiceContainer({
        image: tag,
        network,
        port,
        environment: { SERVED_FILE: servedFile },
        files: [runDirectory],
        runDirectory,
        name: "Image_Test",
        domain: "test.internal",
      });
      try {
        expect(service.host).toBe("image-test.test.internal");
        expect(await (await fetch(`http://127.0.0.1:${port}/`)).text()).toBe("served from the host");
        expect(readFileSync(service.logFile, "utf8")).toContain("listening");
        const neighbour = await runServiceCommand({
          image: tag,
          network,
          command: [
            "node",
            "-e",
            `fetch("http://${service.host}:${port}/").then((r) => r.text()).then((t) => process.stdout.write(t))`,
          ],
          environment: {},
          files: [],
        });
        expect(neighbour.stdout).toBe("served from the host");
      } finally {
        await service.stop();
      }
    },
    CONTAINER_TIMEOUT,
  );

  it(
    "fails with the exit code and the log when the service exits",
    async () => {
      await expect(
        startServiceContainer({
          image: tag,
          network,
          port: await findFreePort(),
          environment: { FAIL: "yes" },
          files: [],
          runDirectory,
          name: "failing",
        }),
      ).rejects.toThrow(/exited with code 3[\s\S]*Invalid configuration/u);
    },
    CONTAINER_TIMEOUT,
  );
});

describe("networkAliasOf", () => {
  it("makes a name a label of a host name", () => {
    expect(networkAliasOf("Setup_ab12.Gateway")).toBe("setup-ab12-gateway");
    expect(networkAliasOf("x".repeat(70))).toHaveLength(63);
  });
});

describe("runServiceCommand", () => {
  it(
    "runs a command in a container of the image and returns its exit code and output",
    async () => {
      const result = await runServiceCommand({
        image: tag,
        network,
        command: [
          "node",
          "-e",
          "process.stdout.write(require('fs').readFileSync(process.env.SERVED_FILE, 'utf8')); process.exit(2)",
        ],
        environment: { SERVED_FILE: servedFile },
        files: [servedFile],
      });
      expect(result).toEqual({ exitCode: 2, stdout: "served from the host", stderr: "" });
    },
    CONTAINER_TIMEOUT,
  );
});

describe("removeServiceImage", () => {
  it("accepts an image that is already gone", async () => {
    await expect(removeServiceImage("fundus-test/never-built:0")).resolves.toBeUndefined();
  });
});
