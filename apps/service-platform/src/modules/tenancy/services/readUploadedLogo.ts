import { err, ERROR_CODES, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { LOGO_LIMITS } from "../constants/LOGO_LIMITS.ts";
import type { ILogo } from "../interfaces/ILogo.ts";
import { logoFormatOf } from "./logoFormatOf.ts";
import { logoSizeOf } from "./logoSizeOf.ts";
import { runLogoConversion } from "./runLogoConversion.ts";

/**
 * Makes the logo the platform stores from the file somebody uploaded, which
 * is not trusted: only its content says what it is, and only the bitmap drawn
 * from it goes on.
 *
 * @param context - The request context.
 * @param tenantId - The tenant whose logo it is.
 * @param image - The file in base64.
 * @returns The logo, or why the file is refused (`422`), with the `source.pointer` of the attribute.
 */
export async function readUploadedLogo(
  context: IWorkContext,
  tenantId: string,
  image: string,
): Promise<IResult<ILogo, IRequestError>> {
  const bytes = new Uint8Array(Buffer.from(image, "base64"));
  const refusal = refusalOf(bytes);
  if (refusal !== undefined) return refused(refusal);
  const logo = await runLogoConversion(context, tenantId, bytes);
  return logo.isOk || ERROR_CODES[logo.error.code].status !== 422 ? logo : refused(logo.error);
}

/** Why a file is refused by its header, before anything is decoded. */
function refusalOf(bytes: Uint8Array): IRequestError | undefined {
  const format = logoFormatOf(bytes);
  if (format === undefined) {
    return { code: "image_format_unsupported", detail: "The file is no PNG, JPEG or WebP." };
  }
  const size = logoSizeOf(bytes, format);
  if (size === undefined) return { code: "image_unreadable", detail: "The header of the file is damaged." };
  const { width, height } = size;
  if (width * height <= LOGO_LIMITS.pixels) return undefined;
  return {
    code: "image_dimensions_exceeded",
    detail: `The image has ${width} × ${height} pixels, more than ${LOGO_LIMITS.pixels} in total.`,
  };
}

/** The refusal of the file, at the attribute that holds it. */
function refused(error: IRequestError): IResult<never, IRequestError> {
  return err({ ...error, source: { pointer: "/data/attributes/image" } });
}
