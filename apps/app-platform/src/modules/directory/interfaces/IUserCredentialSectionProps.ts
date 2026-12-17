import type { InfiniteData, UseInfiniteQueryResult, UseMutationResult } from "@tanstack/react-query";
import type { IReadCollection } from "../../../interfaces/IReadCollection.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import type { ICredentialAction } from "./ICredentialAction.ts";
import type { IUserCredentialsProps } from "./IUserCredentialsProps.ts";

/** Props of the sections of a user's authenticator apps and sessions. */
export interface IUserCredentialSectionProps<TAttributes> extends IUserCredentialsProps {
  /** The query of the credentials. */
  readonly query: UseInfiniteQueryResult<InfiniteData<IReadCollection<TAttributes>, string>>;
  /** Resets an authenticator app or ends sessions; one at a time for the page. */
  readonly act: UseMutationResult<IReadDocument<unknown> | undefined, Error, ICredentialAction>;
}
