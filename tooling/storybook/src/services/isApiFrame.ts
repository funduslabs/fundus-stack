import type { UnhandledFrame } from "../interfaces/UnhandledFrame.ts";

/**
 * Whether a frame no handler answered is a request of the page's API
 * (`/api/…`), which should have been: anything else (Storybook, Vite,
 * fonts) passes through unnoticed.
 */
export function isApiFrame({ frame }: UnhandledFrame): boolean {
  if (frame.protocol !== "http") return false;
  const { request } = frame.data as { readonly request: Request };
  return new URL(request.url).pathname.startsWith("/api/");
}
