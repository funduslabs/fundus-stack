import { http, HttpResponse, type RequestHandler } from "msw";
import * as fixtures from "./platformFixtures.ts";
import { platformHandlers, type PlatformHandlersOptions } from "./platformHandlers.ts";
import type { RouteParameter } from "./RouteStory.tsx";
import type { RouteStoryObj } from "./routeStories.tsx";

const AUTH = "*/api/platform/v1/auth";
const JSON_API = "application/vnd.api+json";

/** The id of the one sign-in of the stories (`platformHandlers.ts`). */
export const SIGN_IN_ID = "01900000-0005-7737-846f-727900000000";

/** The ten recovery codes a sign-in's first authenticator app gets in the stories. */
export const SIGN_IN_RECOVERY_CODES = Array.from(
  { length: 10 },
  (_, index) => `ABCDE-FGH${String(index).padStart(2, "0")}`,
);

/** An answer of the platform, made anew for every request. */
type Answer = () => Response;

/** A JSON:API document. */
function document(
  body: Record<string, unknown>,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return HttpResponse.json(body, { status, headers: { "content-type": JSON_API, ...headers } });
}

/** A JSON:API error document, its error pointing to `pointer` if given. */
export function refusal(
  status: number,
  code: string,
  options: { readonly pointer?: string; readonly headers?: Record<string, string> } = {},
): Answer {
  const source = options.pointer === undefined ? {} : { source: { pointer: options.pointer } };
  return () =>
    document(
      { errors: [{ status: String(status), code, detail: "Refused.", ...source }] },
      status,
      options.headers,
    );
}

/** `429` with `Retry-After: seconds`. */
export function rateLimited(seconds: number): Answer {
  return refusal(429, "rate_limited", { headers: { "retry-after": String(seconds) } });
}

/** `422` for a wrong email or authenticator code. */
export const wrongCode: Answer = refusal(422, "validation_failed", { pointer: "/data/attributes/code" });

/** The sign-in of the stories in `status`, with `attributes` and `meta` of the answer. */
export function signInIn(
  status: string,
  attributes: Record<string, unknown> = {},
  meta?: Record<string, unknown>,
): Answer {
  return () =>
    document({
      data: {
        type: "sign-ins",
        id: SIGN_IN_ID,
        attributes: {
          email: "ada@kestrel.example",
          principalType: "user",
          status,
          attemptsRemaining: 5,
          ...attributes,
        },
      },
      ...(meta === undefined ? {} : { meta }),
    });
}

/** The answers in turn, the last one for every later request. */
function inTurn(answers: readonly Answer[]): Answer {
  let next = 0;
  return () => {
    const answer = answers[Math.min(next, answers.length - 1)];
    next += 1;
    if (answer === undefined) throw new Error("No answer given.");
    return answer();
  };
}

/** What the sign-in API of a story answers instead of `platformHandlers.ts`. */
export interface SignInAnswers {
  readonly start?: Answer;
  /** `GET /auth/sign-ins/{id}`, in turn. */
  readonly read?: readonly Answer[];
  readonly verifyEmailCode?: Answer;
  readonly enrollMfa?: Answer;
  readonly verifyMfa?: Answer;
  readonly acceptInvitation?: Answer;
  /** The address of the session's user (`GET /auth/me`), for a sign-in this page did not see complete. */
  readonly sessionEmail?: string;
}

/** The handlers of `answers`, before those of the platform without a session. */
function signInHandlers(answers: SignInAnswers): RequestHandler[] {
  const { start, read, verifyEmailCode, enrollMfa, verifyMfa, acceptInvitation, sessionEmail } = answers;
  const handlers: [string, "get" | "post", Answer | undefined][] = [
    ["/sign-ins", "post", start],
    ["/sign-ins/:id", "get", read === undefined ? undefined : inTurn(read)],
    ["/sign-ins/:id/verify-email-code", "post", verifyEmailCode],
    ["/sign-ins/:id/enroll-mfa", "post", enrollMfa],
    ["/sign-ins/:id/verify-mfa", "post", verifyMfa],
    ["/invitation-acceptances", "post", acceptInvitation],
    [
      "/me",
      "get",
      sessionEmail === undefined
        ? undefined
        : () => document({ data: { type: "users", attributes: { email: sessionEmail } } }),
    ],
  ];
  return [
    ...handlers.flatMap(([path, method, answer]) =>
      answer === undefined ? [] : [http[method](`${AUTH}${path}`, answer)],
    ),
    ...platformHandlers({ signedOut: true }),
  ];
}

/** A story of a screen before the console at `route.path`, without a session, whose sign-in API answers `answers`. */
export function signingIn(route: RouteParameter, answers: SignInAnswers): RouteStoryObj {
  return { parameters: { route, mockApi: { handlers: { platform: signInHandlers(answers) } } } };
}

/** The pending authorization of the stories, with other `attributes`. */
function authorizationWith(attributes: Partial<typeof fixtures.authorization.attributes>) {
  return { ...fixtures.authorization, attributes: { ...fixtures.authorization.attributes, ...attributes } };
}

/** What the consent of a story differs in from `platformHandlers.ts`. */
export interface ConsentAnswers {
  /** Attributes of the pending authorization. */
  readonly authorization?: Partial<typeof fixtures.authorization.attributes>;
  /** Where the platform sends the browser after the decision. */
  readonly redirectUri?: string;
}

/** A story of the consent screen whose platform answers `answers`, signed in as the owner. */
export function consentingTo(
  route: RouteParameter,
  answers: ConsentAnswers,
  platform: PlatformHandlersOptions = {},
): RouteStoryObj {
  const authorization = authorizationWith(answers.authorization ?? {});
  const path = `${AUTH}/authorizations/${authorization.id}`;
  const { redirectUri } = answers;
  return {
    parameters: {
      route,
      mockApi: {
        handlers: {
          platform: [
            http.get(path, () => document({ data: authorization })),
            ...(redirectUri === undefined
              ? []
              : [
                  http.post(`${path}/decide`, () => document({ data: authorization, meta: { redirectUri } })),
                ]),
            ...platformHandlers(platform),
          ],
        },
      },
    },
  };
}
