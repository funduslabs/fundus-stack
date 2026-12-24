import { z } from "zod";

/**
 * zod schema of the internal URL of a service that `service-gateway` forwards
 * calls to: `http` or `https`, without user info, query or fragment. The path
 * below `/api/<slug>` is appended to it, as to the `origin` of a product.
 */
export const serviceUrlSchema = z.url({ protocol: /^https?$/u }).refine((url) => {
  const parsed = URL.parse(url);
  return (
    parsed !== null &&
    parsed.username === "" &&
    parsed.password === "" &&
    parsed.search === "" &&
    parsed.hash === ""
  );
}, "The URL must not carry user info, a query or a fragment.");
