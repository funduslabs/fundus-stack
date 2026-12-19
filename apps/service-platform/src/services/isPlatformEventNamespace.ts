import { PLATFORM_EVENT_NAMESPACES } from "../constants/PLATFORM_EVENT_NAMESPACES.ts";

/** Prefix of the namespaces of the operators' events (`operator_session`, …). */
const OPERATOR_NAMESPACE_PREFIX = "operator_";

/**
 * Whether a namespace is reserved for platform events: one of
 * `PLATFORM_EVENT_NAMESPACES`, `operator`, or a namespace of the operators'
 * events (`operator_…`).
 *
 * @param namespace - The namespace of an event type.
 * @returns Whether no product may use it.
 */
export function isPlatformEventNamespace(namespace: string): boolean {
  return (
    PLATFORM_EVENT_NAMESPACES.includes(namespace) ||
    namespace === "operator" ||
    namespace.startsWith(OPERATOR_NAMESPACE_PREFIX)
  );
}
