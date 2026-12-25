import { z } from "zod";
import { LOGO_CONVERTER } from "../constants/LOGO_CONVERTER.ts";

/**
 * What the child process that converts a logo answers (`convertLogo`): the
 * logo in base64 with its background, or the code of its refusal. It handled
 * a hostile file, so the platform checks its answer like any other input.
 */
export const logoAnswerSchema = z.union([
  z.strictObject({
    image: z.base64().min(1).max(LOGO_CONVERTER.imageLength),
    background: z.enum(["light", "dark"]),
  }),
  z.strictObject({ refusal: z.enum(["image_blank", "image_dimensions_exceeded", "image_unreadable"]) }),
]);
