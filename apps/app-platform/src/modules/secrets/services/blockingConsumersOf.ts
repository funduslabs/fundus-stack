import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IBlockingConsumers } from "../interfaces/IBlockingConsumers.ts";
import type { ISecretConsumer } from "../interfaces/ISecretConsumer.ts";

/**
 * The services that block a deletion (`409` `secret_in_use`, with the
 * consumers in the `meta` of the error).
 *
 * @param error The error of the deletion.
 * @returns The services; `undefined` for any other error.
 */
export function blockingConsumersOf(error: unknown): IBlockingConsumers | undefined {
  if (!(error instanceof FundusError) || error.code !== "secret_in_use") return undefined;
  const meta = fieldOf(firstOf(fieldOf(error.details, "errors")), "meta");
  const consumers = fieldOf(meta, "consumers");
  return {
    consumers: Array.isArray(consumers) ? consumers.map(consumerOf) : [],
    hasMore: fieldOf(meta, "hasMoreConsumers") === true,
  };
}

/** One consumer; the platform names the object or the declared name, or neither. */
function consumerOf(entry: unknown): ISecretConsumer {
  const consumer = textOf(entry, "consumer") ?? "";
  const reference = textOf(entry, "reference") ?? "";
  return {
    id: textOf(entry, "secretBindingId") ?? `${consumer} ${reference}`,
    consumer,
    reference,
    purpose: textOf(entry, "object") ?? textOf(entry, "declaredName"),
  };
}

/** The first entry of a list. */
function firstOf(list: unknown): unknown {
  return Array.isArray(list) ? list[0] : undefined;
}

/** A field that holds text. */
function textOf(value: unknown, name: string): string | undefined {
  const field = fieldOf(value, name);
  return typeof field === "string" ? field : undefined;
}

/** A field of an object; `undefined` for anything else. */
function fieldOf(value: unknown, name: string): unknown {
  return typeof value === "object" && value !== null ? Reflect.get(value, name) : undefined;
}
