import { type IHttpExchange, interpolate } from "@fundusstack/testing-sdk/steps";
import type { DemoTokenInput } from "../interfaces/DemoTokenInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { sendToInternalAddress } from "../http/sendToInternalAddress.ts";
import { signDemoAssertion } from "./signDemoAssertion.ts";

/** `client_assertion_type` of RFC 7523. */
const ASSERTION_TYPE = "urn:ietf:params:oauth:client-assertion-type:jwt-bearer";

/**
 * The service for demos asks for a JWT at the internal address: for the
 * installation or another `resource`, or with a person for that person.
 */
export async function requestDemoToken(world: PlatformWorld, input: DemoTokenInput): Promise<IHttpExchange> {
  const { key, person } = input;
  const signed = key === undefined ? {} : { key };
  const grant =
    person === undefined
      ? {
          grant_type: "client_credentials",
          resource: interpolate(input.resource ?? "urn:fundus:installation", world.values),
        }
      : {
          grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
          assertion: await signDemoAssertion(world, { ...signed, person }),
        };
  return sendToInternalAddress(world, {
    method: "POST",
    path: "/api/platform/v1/auth/oauth/token",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      ...grant,
      audience: input.audience ?? "platform",
      client_assertion_type: ASSERTION_TYPE,
      client_assertion: await signDemoAssertion(world, signed),
    }).toString(),
  });
}
