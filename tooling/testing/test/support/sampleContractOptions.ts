import { createEvent, createId } from "@funduslabs/core";
import { type ContractStepsInput, postgresUrl, useDatabase } from "../../src/index.ts";
import { sampleWebhookSecret } from "../sampleProduct/sampleWebhookSecret.ts";
import { coverageDirectory } from "./coverageDirectory.ts";
import { recordApiCall } from "./recordApiCall.ts";
import { testEnvironment } from "./testEnvironment.ts";

/** The sample product's message catalogs. */
const MESSAGE_CATALOGS = new URL("../sampleProduct/locales", import.meta.url).pathname;

/**
 * The options of the contract steps for the sample product: it is called
 * directly on 127.0.0.1, its tables live in the schema `notes`, and its
 * webhook endpoint records each delivery in `notes_received_webhook`.
 */
export const sampleContractOptions: ContractStepsInput = {
  coverageDirectory,
  recordApiCall,
  service: () => {
    const { product, fakePlatform } = testEnvironment.require();
    return {
      port: product.port,
      host: `127.0.0.1:${product.port}`,
      validToken: async () => {
        const organization = await fakePlatform.addOrganization("active");
        const principal = await fakePlatform.addPrincipal({ tenantId: organization.tenantId, type: "user" });
        return fakePlatform.mintProductJwt({ principalId: principal.id });
      },
    };
  },
  database: () => {
    const postgres = testEnvironment.requirePostgres();
    return {
      url: postgres.url,
      applicationUrl: postgresUrl({ endpoint: postgres, role: postgres.application }),
      schema: "notes",
      globalTables: [],
    };
  },
  outbox: () => ({ url: testEnvironment.requirePostgres().url, table: "notes.notes_outbox" }),
  webhookEndpoint: () => ({
    path: "/webhooks/platform",
    secret: sampleWebhookSecret,
    event: () =>
      createEvent({
        type: "user.deleted",
        source: "fundus-platform",
        tenantId: createId("tnt"),
        actor: { type: "system", id: "platform" },
        data: { userId: createId("usr") },
      }),
    processedCount: async (webhookId) => {
      const [row] = await useDatabase(
        testEnvironment.requirePostgres().url,
        (sql) =>
          sql<
            { count: number }[]
          >`select count(*)::int as count from notes.notes_received_webhook where id = ${webhookId}`,
      );
      return row?.count ?? 0;
    },
  }),
  messageCatalogs: MESSAGE_CATALOGS,
};
