import type { IOrganizationLogoAttributes } from "../../src/interfaces/IOrganizationLogoAttributes.ts";
import { LOGOS } from "./logoFixtures.ts";

/** The box in pixels the platform shrinks a logo into. */
const BOX = { width: 512, height: 128 } as const;

/**
 * An uploaded logo as the platform answers it: a PNG that fits into its box, with the background it can be
 * seen on. The platform decides more finely (`logoBackgroundOf`); here white lettering is told from the rest.
 *
 * @param base64 The bytes of the file in base64.
 * @returns The logo; the wide one for bytes that are no image, as the tests upload them.
 */
export async function drawUploadedLogo(base64: string): Promise<IOrganizationLogoAttributes> {
  const bytes = Uint8Array.from(atob(base64), (character) => character.codePointAt(0) ?? 0);
  const image = await createImageBitmap(new Blob([bytes])).catch(() => undefined);
  const context = document.createElement("canvas").getContext("2d");
  if (image === undefined || context === null) return LOGOS.wide;
  const { canvas } = context;
  // Never enlarged.
  const scale = Math.min(1, BOX.width / image.width, BOX.height / image.height);
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const [, png = ""] = canvas.toDataURL("image/png").split(",");
  return { image: png, background: backgroundOf(data) };
}

/** `dark` for a transparent logo of which most is nearly white, else `light`. */
function backgroundOf(pixels: Uint8ClampedArray): "light" | "dark" {
  let [visible, white] = [0, 0];
  for (let index = 0; index < pixels.length; index += 4) {
    const [red = 0, green = 0, blue = 0, opacity = 0] = pixels.subarray(index, index + 4);
    if (opacity < 32) continue;
    visible += 1;
    if (Math.min(red, green, blue) > 180) white += 1;
  }
  const hasOwnBackground = visible >= 0.9 * (pixels.length / 4);
  return !hasOwnBackground && white > visible / 2 ? "dark" : "light";
}
