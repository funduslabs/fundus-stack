import type { IMailLanguage } from "../../../interfaces/IMailLanguage.ts";
import { findUserByEmail } from "../../../repositories/findUserByEmail.ts";
import type { IFindSignInSubjectArgs } from "../interfaces/IFindSignInSubjectArgs.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The language of a mail with a sign-in code: the user's own, else the
 * default of the organization; for operators, who belong to no
 * organization, the language of `platform.mail.operatorLanguage`. The user is looked up by address
 * whether or not the address can sign in, so the answer takes as long.
 *
 * @param input - The realm, the address and the transaction the user is looked up in.
 * @returns The language of the mail.
 */
export async function signInMailLanguageOf(input: IFindSignInSubjectArgs): Promise<IMailLanguage> {
  if (input.realm.kind === "operator") return usePlatformConfig().mail.operatorLanguage;
  const user = await findUserByEmail(input.transaction, { email: input.email });
  return user?.locale ?? input.realm.tenant.defaultLocale;
}
