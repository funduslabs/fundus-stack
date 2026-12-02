import { AfterAll, Before, BeforeAll, setDefaultTimeout, setWorldConstructor } from "@cucumber/cucumber";
import { startFakePlatform } from "../../src/index.ts";
import { sampleManifest } from "../sampleProduct/sampleManifest.ts";
import { startSampleProduct } from "../sampleProduct/startSampleProduct.ts";
import { SampleWorld } from "./SampleWorld.ts";
import { testEnvironment } from "./testEnvironment.ts";

/** The sample product's client secret. */
const CLIENT_SECRET = "notes-test-secret";

/** Starting SpiceDB can take a while on a cold Docker. */
const START_TIMEOUT_MS = 120_000;

setWorldConstructor(SampleWorld);
setDefaultTimeout(20_000);

BeforeAll({ timeout: START_TIMEOUT_MS }, async function () {
  const fakePlatform = await startFakePlatform({ manifest: sampleManifest, clientSecret: CLIENT_SECRET });
  const product = await startSampleProduct({ platformUrl: fakePlatform.url, clientSecret: CLIENT_SECRET });
  fakePlatform.setProductUrl(product.url);
  testEnvironment.set({ fakePlatform, product });
});

Before(async function () {
  await testEnvironment.requireFakePlatform().reset();
});

AfterAll({ timeout: START_TIMEOUT_MS }, async function () {
  await testEnvironment.stop();
});
