import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { requireLastExchange } from "./requireLastExchange.ts";

/**
 * Registers the steps of `defineResponseSteps` on the cookies the last
 * response sets: with which attributes, cleared, or not at all.
 */
export function defineCookieSteps(): void {
  Then(
    "the response sets the cookie {string} with {string}",
    function (this: IExchangeWorld, name: string, attributes: string) {
      const cookie = setCookieOf(this, name);
      for (const attribute of attributes.split(";").map((part) => part.trim())) {
        ok(
          cookie
            .split(";")
            .map((part) => part.trim())
            .includes(attribute),
          `${cookie} lacks ${attribute}.`,
        );
      }
    },
  );

  Then("the response clears the cookie {string}", function (this: IExchangeWorld, name: string) {
    const cookie = setCookieOf(this, name);
    ok(cookie.startsWith(`${name}=;`) && cookie.includes("Max-Age=0"), `${cookie} does not clear ${name}.`);
  });

  Then("the response sets no cookie {string}", function (this: IExchangeWorld, name: string) {
    const cookies = requireLastExchange(this).response.cookies;
    ok(!cookies.some((cookie) => cookie.startsWith(`${name}=`)), `The response sets ${name}.`);
  });
}

/** The `Set-Cookie` of the last response for a cookie name. */
function setCookieOf(world: IExchangeWorld, name: string): string {
  const cookie = requireLastExchange(world).response.cookies.find((value) => value.startsWith(`${name}=`));
  ok(cookie, `The response sets no cookie ${name}.`);
  return cookie;
}
