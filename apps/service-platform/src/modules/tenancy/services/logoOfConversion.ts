import { attemptSync, err, type ILogger, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { internalError } from "../../../services/internalError.ts";
import { LOGO_BOX } from "../constants/LOGO_BOX.ts";
import { LOGO_CONVERTER } from "../constants/LOGO_CONVERTER.ts";
import type { IConversionEnd } from "../interfaces/IConversionEnd.ts";
import type { ILogo } from "../interfaces/ILogo.ts";
import type { ILogoAnswer } from "../interfaces/ILogoAnswer.ts";
import { logoAnswerSchema } from "../schemas/logoAnswerSchema.ts";
import { logoFormatOf } from "./logoFormatOf.ts";
import { logoSizeOf } from "./logoSizeOf.ts";

/** What a refusal of the conversion says. */
const REFUSALS = {
  image_blank: "The image shows nothing.",
  image_dimensions_exceeded: "The image has more pixels than allowed.",
  image_unreadable: "The file is damaged or too complex to be read.",
} as const;

/**
 * The logo a child process made, or why there is none. Only what happens after the
 * image library was loaded can be the fault of the file.
 *
 * @param end - How the process ended and what it wrote.
 * @param logger - Takes every end but an answer.
 * @returns The logo; `422` for a file that is refused or broke the conversion, `503` for a process that was too slow, which
 *   no file within the limits is by itself, and `500` for one that could not start.
 */
export function logoOfConversion(end: IConversionEnd, logger: ILogger): IResult<ILogo, IRequestError> {
  const failure = failureOf(end, logger);
  if (failure !== undefined) return err(failure);
  const answer = answerOf(end);
  if (answer === undefined) {
    logger.warn("logo conversion broke", { exitCode: end.error?.code, signal: end.error?.signal });
  }
  if (answer !== undefined && "image" in answer) {
    return ok({ image: Buffer.from(answer.image, "base64"), background: answer.background });
  }
  const code = answer?.refusal ?? "image_unreadable";
  return err({ code, detail: REFUSALS[code] });
}

/** The failure of a process that is not the fault of its file: it was stopped, or never loaded the image library. */
function failureOf({ error, output }: IConversionEnd, logger: ILogger): IRequestError | undefined {
  const fields = { exitCode: error?.code, signal: error?.signal };
  if (error?.killed === true) {
    logger.warn("logo conversion stopped", fields);
    return { code: "unavailable", detail: "The conversion took too long. Try again in a moment." };
  }
  if (output.startsWith(LOGO_CONVERTER.ready)) return undefined;
  logger.error("logo conversion not started", fields);
  return internalError("The conversion of logos does not start.");
}

/** The answer of the process, or `undefined` when it broke or what it wrote is none. */
function answerOf({ error, output }: IConversionEnd): ILogoAnswer | undefined {
  if (error !== null) return undefined;
  const document = attemptSync((): unknown => JSON.parse(output.slice(LOGO_CONVERTER.ready.length)));
  const answer = document.isOk ? logoAnswerSchema.safeParse(document.value).data : undefined;
  return answer !== undefined && "image" in answer && !isLogo(answer.image) ? undefined : answer;
}

/** Whether an image is what the process should have drawn: a PNG that fits into `LOGO_BOX`. */
function isLogo(image: string): boolean {
  const bytes = Buffer.from(image, "base64");
  const size = logoFormatOf(bytes) === "png" ? logoSizeOf(bytes, "png") : undefined;
  return size !== undefined && size.width <= LOGO_BOX.width && size.height <= LOGO_BOX.height;
}
