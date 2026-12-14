import { defineMiddleware } from "nitro";
import { moduleAssetsMiddleware } from "../http/middlewares/moduleAssetsMiddleware.ts";

/**
 * Module assets: answers `/_modules/<slug>/<version>/…` with the files of
 * the product's module, for users who may use the product (see
 * `moduleAssetsMiddleware`), and passes every other request on.
 */
export default defineMiddleware(moduleAssetsMiddleware);
