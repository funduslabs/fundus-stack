import { z } from "zod";
import { authorizationCodeRequestSchema } from "./authorizationCodeRequestSchema.ts";
import { clientCredentialsRequestSchema } from "../schemas/clientCredentialsRequestSchema.ts";
import { jwtBearerRequestSchema } from "../schemas/jwtBearerRequestSchema.ts";
import { tokenExchangeRequestSchema } from "../schemas/tokenExchangeRequestSchema.ts";
import { refreshTokenRequestSchema } from "./refreshTokenRequestSchema.ts";

/**
 * Request body of `token` (POST /auth/oauth/token).
 */
export const tokenRequestBodySchema = z.discriminatedUnion("grant_type", [
  authorizationCodeRequestSchema,
  refreshTokenRequestSchema,
  clientCredentialsRequestSchema,
  tokenExchangeRequestSchema,
  jwtBearerRequestSchema,
]);
