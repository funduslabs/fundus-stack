import type { IRelationshipFilter, IRelationshipUpdate } from "@fundusstack/authz";
import type { IError, IResult } from "@fundusstack/core";
import { defineOutbox } from "@fundusstack/events-server";
import type { IPlatformOutbox } from "../interfaces/IPlatformOutbox.ts";
import { CONSUMERS_TARGET } from "../constants/CONSUMERS_TARGET.ts";
import { platformAudienceOf } from "./platformAudienceOf.ts";

/**
 * Defines the outbox of the platform (`platform.outbox_message`, ADR G-0011
 * §8.2), once (`usePlatformOutbox`): every event goes to the one target of the
 * modules' consumers (`CONSUMERS_TARGET`), with its audience
 * (`platformAudienceOf`).
 *
 * @returns The outbox, or why its definition is invalid.
 */
export function definePlatformOutbox(): IResult<IPlatformOutbox, IError> {
  return defineOutbox<IRelationshipUpdate, IRelationshipFilter>({
    table: "platform.outbox_message",
    eventTargets: [CONSUMERS_TARGET],
    audienceOf: platformAudienceOf,
  });
}
