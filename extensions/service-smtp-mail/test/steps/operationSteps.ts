import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { Then, When } from "@cucumber/cucumber";
import { SIGN_IN_CODE } from "../support/constants.ts";
import { serviceOf, startedServices } from "../support/environment.ts";
import type { IMailWorld } from "../support/interfaces/IMailWorld.ts";

/** The files a container gets from Docker or the test at its start, not from the service. */
const GIVEN_FILES =
  /^\/(?:\.dockerenv$|etc\/(?:hosts|hostname|resolv\.conf)|tmp\/fundus-service-smtp-mail-test-|var\/folders\/)/u;

/** The log lines of the scenario. */
function logLinesOf(world: IMailWorld): readonly string[] {
  if (world.logLines === undefined) throw new Error("The scenario has not read the logs yet.");
  return world.logLines;
}

When("the logs of the service are read", async function (this: IMailWorld) {
  // The last entries reach the log files within this time.
  await new Promise((resolve) => setTimeout(resolve, 1000));
  const services = await startedServices();
  this.logLines = services.flatMap((started) =>
    readFileSync(started.service.logFile, "utf8")
      .split("\n")
      .filter((line) => line !== ""),
  );
});

Then("they hold entries of the level {string}", function (this: IMailWorld, level: string) {
  const levels = logLinesOf(this).map((line) => JSON.parse(line).level);
  assert.ok(levels.includes(level), `No entry of the level ${level} among ${levels.length} lines.`);
});

Then("no log line holds the sign-in code", function (this: IMailWorld) {
  assert.deepEqual(
    logLinesOf(this).filter((line) => line.includes(SIGN_IN_CODE)),
    [],
  );
});

Then(
  "no log line holds {string}, {string}, {string} or {string}",
  function (this: IMailWorld, first: string, second: string, third: string, fourth: string) {
    const addresses = [first, second, third, fourth];
    const found = logLinesOf(this).filter((line) => addresses.some((address) => line.includes(address)));
    assert.deepEqual(found, []);
  },
);

Then("neither replica has written a file", async function () {
  for (const name of ["replica-1", "replica-2"]) {
    const { service } = await serviceOf(name);
    // The last file the build writes: every other file of the image is at most as new.
    const found = await service.container.exec([
      "find",
      "/",
      "-xdev",
      "-type",
      "f",
      "-newer",
      "/app/.output/nitro.json",
      "-not",
      "-path",
      "/proc/*",
    ]);
    const written = found.output
      .split("\n")
      .filter((path) => path !== "" && !path.startsWith("find:") && !GIVEN_FILES.test(path));
    assert.deepEqual(written, [], `${name} wrote files.`);
  }
});
