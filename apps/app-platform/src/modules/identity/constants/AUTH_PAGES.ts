import type { IAuthPage } from "../interfaces/IAuthPage.ts";

/** The screens without the console, in the order `authPageOf` checks their paths. */
export const AUTH_PAGES: readonly IAuthPage[] = ["signIn", "consent", "acceptInvitation"] as const;
