import { createEventStream, createPlatformRuntime } from "@fundusstack/module-sdk/host";
import type { IBootedHost } from "../interfaces/IBootedHost.ts";
import type { IHostPreferences } from "../interfaces/IHostPreferences.ts";
import type { IHostSession } from "../interfaces/IHostSession.ts";
import { createHostPreferences } from "./createHostPreferences.ts";

/**
 * The event stream of the tenant, the runtime every module shares and the
 * user's choices: those saved on the account win over those of this
 * browser, and they reach every module.
 *
 * @param initial The session the page starts with.
 * @param account The language and theme saved on the account.
 * @returns The event stream, the runtime and the user's choices.
 */
export function startRuntime(
  initial: IHostSession,
  account: Partial<IHostPreferences>,
): Pick<IBootedHost, "events" | "runtime" | "preferences"> {
  const events = createEventStream({ tenantId: initial.tenant.id });
  const runtime = createPlatformRuntime({ server: events, language: initial.language, theme: "light" });
  const preferences = createHostPreferences({
    userId: initial.principal.id,
    language: initial.language,
    account,
    runtime,
  });
  return { events, runtime, preferences };
}
