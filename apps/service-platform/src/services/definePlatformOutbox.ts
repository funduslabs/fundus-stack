import type { RelationshipFilter, RelationshipUpdate } from "@fundusstack/authz";
import type { IError, IResult } from "@fundusstack/core";
import { defineOutbox } from "@fundusstack/events-server";
import type { PlatformOutbox } from "../interfaces/PlatformOutbox.ts";
import { CONSUMERS_TARGET } from "../constants/CONSUMERS_TARGET.ts";
import { platformAudienceOf } from "./platformAudienceOf.ts";

/**
 * Defines the outbox of the platform (`platform.outbox_message`, ADR G-0011
 * §8.2), once per application context (`createApplicationContext`): every event goes to the one target of the
 * modules' consumers (`CONSUMERS_TARGET`), with its audience
 * (`platformAudienceOf`).
 *
 * @returns The outbox, or why its definition is invalid.
 */
export function definePlatformOutbox(): IResult<PlatformOutbox, IError> {
  return defineOutbox<RelationshipUpdate, RelationshipFilter>({
    table: "platform.outbox_message",
    eventTargets: [CONSUMERS_TARGET],
    audienceOf: platformAudienceOf,
  });
}
