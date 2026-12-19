import { randomBytes } from "node:crypto";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import type { IIssuedToken } from "../interfaces/IIssuedToken.ts";

/**
 * Issues an opaque proxy token for what it stands for.
 *
 * @param state - The state of the fake platform, which remembers the token.
 * @param token - The principal (and application) the token stands for.
 * @returns The token.
 */
export function issueFakeToken(state: Pick<IFakePlatformState, "tokens">, token: IIssuedToken): string {
  const value = `fpt_${randomBytes(24).toString("base64url")}`;
  state.tokens.set(value, token);
  return value;
}
