import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import { secretBindingSchema } from "../schemas/secretBindingSchema.ts";
import type { ICreateSecretBindingArgs } from "../interfaces/ICreateSecretBindingArgs.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { ISecretBindingsResource } from "../interfaces/ISecretBindingsResource.ts";
import type { components } from "../../../generated/v1.ts";
import { listOperations } from "./listOperations.ts";
import { readResource } from "./readResource.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { requireId } from "./requireId.ts";
import { sendWithoutContent } from "./sendWithoutContent.ts";
import { toResource } from "./toResource.ts";

/** The JSON:API type of a binding. */
const TYPE = "secret-bindings";

/**
 * Which service uses which secret (`/secret-bindings`): list, create and end.
 *
 * @param api - The platform API the requests go through.
 * @returns The secret bindings resource.
 */
export function createSecretBindingsResource(api: IPlatformApi): ISecretBindingsResource {
  const operation = "GET /secret-bindings";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/secret-bindings", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource(value, { operation, type: TYPE, schema: secretBindingSchema }),
      );
    }),
    create: (input, options) =>
      readResource(
        () =>
          api.POST("/api/platform/v1/secret-bindings", {
            body: createDocumentOf(input),
            headers: { ...jsonApiAccept, "content-type": "application/vnd.api+json" },
            ...signalOption(options?.signal),
          }),
        { operation: "POST /secret-bindings", type: TYPE, schema: secretBindingSchema },
      ),
    delete: async (id, options) => {
      const checkedId = requireId(id, "secret binding");
      if (!checkedId.isOk) return checkedId;
      return sendWithoutContent(() =>
        api.DELETE("/api/platform/v1/secret-bindings/{id}", {
          params: { path: { id: checkedId.value } },
          headers: jsonApiAccept,
          ...signalOption(options?.signal),
        }),
      );
    },
  };
}

/** The `SecretBindingsCreateDocument` of a new binding. */
function createDocumentOf(
  input: ICreateSecretBindingArgs,
): components["schemas"]["SecretBindingsCreateDocument"] {
  const { consumer, reference, object, declaredName } = input;
  return {
    data: {
      type: TYPE,
      attributes: {
        reference,
        ...(object === undefined ? {} : { object }),
        ...(declaredName === undefined ? {} : { declaredName }),
      },
      ...(consumer === undefined
        ? {}
        : { relationships: { consumer: { data: { type: "service-accounts", id: consumer } } } }),
    },
  };
}
