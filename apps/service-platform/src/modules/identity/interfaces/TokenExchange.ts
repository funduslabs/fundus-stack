import type { IErrorCode } from "@fundusstack/core";
import type { User } from "../../../interfaces/User.ts";
import type { Grant } from "./Grant.ts";
import type { IssuedTokens } from "./IssuedTokens.ts";

/**
 * What the transaction of a code exchange or refresh came to; refusals are
 * thrown after the commit, so a revoked grant stays revoked.
 */
export type TokenExchange =
  | { readonly kind: "refused"; readonly error: IErrorCode; readonly description: string }
  | {
      readonly kind: "issued";
      readonly grant: Grant;
      readonly user: User;
      readonly tokens: IssuedTokens;
      readonly nonce: string | null;
    };
