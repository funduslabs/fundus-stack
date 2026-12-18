/**
 * @file Steps for the server of a module of the installation: a new build of
 * one of its files.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Given(
  "the module server of {string} serves {string} with {string}",
  async function (this: PlatformWorld, slug: string, path: string, body: string) {
    await this.environment.stubProduct.serveModuleFile(`/modules/${slug}/${path}`, body);
  },
);
