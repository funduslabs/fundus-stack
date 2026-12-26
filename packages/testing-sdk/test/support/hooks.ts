import { AfterAll, Before, BeforeAll, setDefaultTimeout, setWorldConstructor } from "@cucumber/cucumber";
import { postgresUrl, startPostgres } from "@fundusstack/testing-sdk/environment";
import { saveOpenApiDocument } from "@fundusstack/testing-sdk/coverage";
import { startFakePlatform } from "@fundusstack/testing-sdk/fakes";
import { migrateSampleDatabase } from "../sampleProduct/migrateSampleDatabase.ts";
import { sampleManifest } from "../sampleProduct/sampleManifest.ts";
import { startSampleProduct } from "../sampleProduct/startSampleProduct.ts";
import { coverageDirectory } from "./coverageDirectory.ts";
import { sampleClientSecret } from "./sampleClientSecret.ts";
import { SampleWorld } from "./SampleWorld.ts";
import { testEnvironment } from "./testEnvironment.ts";

/** Starting PostgreSQL and SpiceDB can take a while on a cold Docker. */
const START_TIMEOUT_MS = 120_000;

setWorldConstructor(SampleWorld);
setDefaultTimeout(20_000);

BeforeAll({ timeout: START_TIMEOUT_MS }, async function () {
  const [{ container: postgresContainer, endpoint: postgres }, fakePlatform] = await Promise.all([
    startPostgres({ database: "notes" }),
    startFakePlatform({ manifest: sampleManifest, clientSecret: sampleClientSecret }),
  ]);
  await migrateSampleDatabase({
    ownerUrl: postgresUrl({ endpoint: postgres, role: postgres.owner }),
    applicationRole: postgres.application.user,
  });
  const product = await startSampleProduct({
    platformUrl: fakePlatform.url,
    clientSecret: sampleClientSecret,
    databaseUrl: postgresUrl({ endpoint: postgres, role: postgres.application }),
  });
  fakePlatform.setProductUrl(product.url);
  await saveOpenApiDocument({ port: product.port, coverageDirectory });
  testEnvironment.set({ postgres, postgresContainer, fakePlatform, product });
});

Before(async function () {
  await testEnvironment.requireFakePlatform().reset();
});

AfterAll({ timeout: START_TIMEOUT_MS }, async function () {
  await testEnvironment.stop();
});
