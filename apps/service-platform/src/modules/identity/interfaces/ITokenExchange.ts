import type { IErrorCode } from "@fundusstack/platform-sdk/core";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IGrant } from "./IGrant.ts";
import type { IIssuedTokens } from "./IIssuedTokens.ts";

/**
 * What the transaction of a code exchange or refresh came to; refusals are
 * thrown after the commit, so a revoked grant stays revoked.
 */
export type ITokenExchange =
  | { readonly kind: "refused"; readonly error: IErrorCode; readonly description: string }
  | {
      readonly kind: "issued";
      readonly grant: IGrant;
      readonly user: IUser;
      readonly tokens: IIssuedTokens;
      readonly nonce: string | null;
    };
