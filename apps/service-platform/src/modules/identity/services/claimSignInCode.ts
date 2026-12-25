import { attempt, err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { z } from "zod";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { MAIL_DAY_MS } from "../../../constants/MAIL_DAY_MS.ts";
import { useSignInRefusals } from "../clients/useSignInRefusals.ts";
import { useValkey } from "../../../clients/useValkey.ts";
import { CLAIM_SIGN_IN_CODE_SCRIPT } from "../constants/CLAIM_SIGN_IN_CODE_SCRIPT.ts";
import type { IClaimSignInCodeArgs } from "../interfaces/IClaimSignInCodeArgs.ts";
import type { ISignInCodeClaim } from "../interfaces/ISignInCodeClaim.ts";
import { signInCodeBudgetsOf } from "./signInCodeBudgetsOf.ts";
import { signInCodeKeysOf } from "./signInCodeKeysOf.ts";

/** Mails a day after which the pauses grow: at once for a new browser, later for a known one. */
const MAILS_BEFORE_PAUSES_GROW = { new: 1, known: 10 } as const;

/** What the script answers. */
const answerSchema = z.tuple([z.enum(["new", "shared", "code_pause", "full"]), z.string(), z.number()]);

/**
 * Decides which code a sign-in gets. A new one is mailed after a pause since
 * the last mail to the address, `durations.signInCodeResend` at first and
 * four times as long after every mail, up to
 * `durations.signInCodePauseLimit`. Within the pause the sign-in gets the
 * code that is out, which the person has in their mailbox, for as long after
 * its mail as `durations.signInCode`: so somebody else who asks for codes
 * locks nobody out. Once it was used, a new browser gets a new one instead,
 * which looks the same from outside. Without one, or once a limit a day is
 * reached (`signInCodeBudgetsOf`), it is `429` with `Retry-After`.
 * Nothing here depends on whether the address can sign in.
 *
 * @param input - The realm, the address, whether the browser is known and the hash of a new code.
 * @returns The code of the sign-in, the `429`, or `internal` when Valkey does not answer.
 */
export async function claimSignInCode(
  input: IClaimSignInCodeArgs,
): Promise<IResult<ISignInCodeClaim, IRequestError>> {
  const { durations } = usePlatformConfig();
  const keys = signInCodeKeysOf(input);
  const { name, budgets } = signInCodeBudgetsOf(input);
  const answer = await attempt(() =>
    useValkey().eval(
      CLAIM_SIGN_IN_CODE_SCRIPT,
      2 + budgets.length,
      keys.mails,
      keys.code,
      ...budgets.map(({ key }) => key),
      input.codeHash,
      durations.signInCodeResend,
      durations.signInCodePauseLimit,
      durations.signInCode,
      MAIL_DAY_MS,
      MAILS_BEFORE_PAUSES_GROW[input.isKnownBrowser ? "known" : "new"],
      // A stranger must not learn from a refusal that the code was used, so that the address exists.
      input.isKnownBrowser ? 0 : 1,
      ...budgets.map(({ limit }) => limit),
    ),
  );
  if (!answer.isOk) {
    const detail = "The request could not be completed.";
    return err({ code: "internal", detail, cause: answer.error });
  }
  const [outcome, codeHash, waitMs] = answerSchema.parse(answer.value);
  if (outcome === "new" || outcome === "shared") return ok({ codeHash, isNew: outcome === "new" });
  useSignInRefusals().add(1, {
    limit: outcome === "full" ? name : outcome,
  });
  return err({
    code: "rate_limited",
    detail: "No code can be sent yet; try again later.",
    headers: { "retry-after": String(Math.max(1, Math.ceil(waitMs / 1000))) },
  });
}
