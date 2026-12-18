import { platformEventNamespaces } from "../constants/platformEventNamespaces.ts";

/** Prefix of the namespaces of the operators' events (`operator_session`, …). */
const OPERATOR_NAMESPACE_PREFIX = "operator_";

/**
 * Whether a namespace is reserved for platform events (ADR G-0014 as
 * amended): one of `platformEventNamespaces`, `operator`, or a namespace of
 * the operators' events (`operator_…`).
 */
export function isPlatformEventNamespace(namespace: string): boolean {
  return (
    platformEventNamespaces.includes(namespace) ||
    namespace === "operator" ||
    namespace.startsWith(OPERATOR_NAMESPACE_PREFIX)
  );
}
