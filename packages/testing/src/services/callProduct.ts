import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { FAKE_PLATFORM_ERROR_HEADER } from "../constants/FAKE_PLATFORM_ERROR_HEADER.ts";
import { interpolate } from "./interpolate.ts";
import { sendHttpRequest } from "./sendHttpRequest.ts";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";
import type { ICallProductArgs } from "../interfaces/ICallProductArgs.ts";
import { requireProduct } from "./requireProduct.ts";
import { requirePrincipal } from "./requirePrincipal.ts";

/**
 * Calls the product through the fake platform's proxy as a named
 * principal: `/api/<slug><path>` with its token (or a token of an
 * application acting for it, remembered as the application's name),
 * a JSON:API body when given; records the exchange, and the call for the
 * API coverage gate when the product answered it (not a refusal of the
 * fake platform).
 *
 * @param world - The scenario's world with its principals, named values and the exchange it records.
 * @param input - The principal, product, method, path and body of the call, and an optional acting application.
 */
export async function callProduct(world: IFakePlatformWorld, input: ICallProductArgs): Promise<void> {
  requireProduct(world, input.product);
  const principal = requirePrincipal(world, input.name);
  let token = principal.token;
  if (input.application !== undefined) {
    const applicationId = world.values.get(input.application) ?? createUuidV7();
    world.values.set(input.application, applicationId);
    token = world.fakePlatform.issueAccessToken({ principalId: principal.id, applicationId });
  }
  const path = interpolate(input.path, world.values);
  const body = input.body === undefined ? undefined : interpolate(input.body, world.values);
  const request = {
    method: input.method,
    host: new URL(world.fakePlatform.url).host,
    path: `/api/${world.fakePlatform.productSlug}${path}`,
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.api+json, application/json",
      ...(body === undefined ? {} : { "content-type": "application/vnd.api+json" }),
    },
    ...(body === undefined ? {} : { body }),
  };
  const response = await sendHttpRequest({ port: world.fakePlatform.port, ...request });
  const isFromProduct = response.headers[FAKE_PLATFORM_ERROR_HEADER] === undefined;
  const operation = isFromProduct
    ? input.recordApiCall?.({
        method: input.method,
        path: world.fakePlatform.productPathOf(path),
        status: response.status,
      })
    : undefined;
  world.recordExchange({ request, response, ...(operation === undefined ? {} : { operation }) });
}
