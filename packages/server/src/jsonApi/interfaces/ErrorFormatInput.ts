import type { OAuthErrorFormat } from "../../interfaces/OAuthErrorFormat.ts";
import type { OperationDefinition } from "../../interfaces/OperationDefinition.ts";

/**
 * What {@link errorFormatOf} reads.
 */
export interface ErrorFormatInput {
  /** The matched operation; absent for unknown routes. */
  readonly operation: OperationDefinition | undefined;
  /** The OAuth error body of the document, when the service has OAuth endpoints. */
  readonly oauthErrors: OAuthErrorFormat | undefined;
}
