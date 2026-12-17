import type { IUnhandledFrame } from "../interfaces/IUnhandledFrame.ts";

/**
 * Whether a frame no handler answered is a request of the page's API
 * (`/api/…`), which should have been: anything else (Storybook, Vite,
 * fonts) passes through unnoticed.
 * @param unhandled The frame and MSW's default reactions.
 * @returns Whether it is an HTTP request below `/api/`.
 */
export function isApiFrame({ frame }: IUnhandledFrame): boolean {
  if (frame.protocol !== "http" || typeof frame.data !== "object" || frame.data === null) return false;
  const request: unknown = Reflect.get(frame.data, "request");
  return request instanceof Request && new URL(request.url).pathname.startsWith("/api/");
}
