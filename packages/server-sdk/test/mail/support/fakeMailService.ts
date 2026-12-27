import { ERROR_CODES, type IError } from "@fundusstack/platform-sdk/core";
import {
  type IMail,
  type IMailServiceFetch,
  MAIL_SERVICE_STATUS,
  receiveMail,
  verifyMailServiceRequest,
} from "@fundusstack/server-sdk/mail";
import { mailRequestSchema, responseSchemaOf } from "./contractSchemaOf.ts";

/** A mail service for the tests, built only from what the package offers a mail service. */
export interface IFakeMailService {
  /** The `fetch` that the client of the platform sends with; it answers as the mail service. */
  readonly fetch: IMailServiceFetch;
  /** The mails delivered, once per ID. */
  readonly delivered: IMail[];
  /** Every request received, as `<method> <path> <status>`. */
  readonly received: string[];
  /** The raw headers of the last request. */
  readonly lastHeaders: () => Readonly<Record<string, string>>;
  /** Makes the next answers of `POST /mails` those of a failing mail service, or clears it with `undefined`. */
  readonly answerWith: (response: (() => Response) | undefined) => void;
}

/** A JSON:API error answer of the error code registry, with extra headers. */
export function errorAnswer(error: IError, headers: Record<string, string> = {}): Response {
  const { status, title } = ERROR_CODES[error.code];
  return Response.json(
    { errors: [{ status: String(status), code: error.code, title, detail: error.detail }] },
    { status, headers: { "content-type": "application/vnd.api+json", ...headers } },
  );
}

/**
 * Starts a mail service with this signing secret. Every request is checked
 * against the contract, and so is every answer, so every test of the client
 * against it is a contract test of both sides.
 */
export function fakeMailService(secret: string): IFakeMailService {
  const delivered: IMail[] = [];
  const received: string[] = [];
  let headers: Record<string, string> = {};
  let failing: (() => Response) | undefined;

  const answer = (path: string, method: string, body: string): Response => {
    if (path === "/status" && method === "GET") {
      const verified = verifyMailServiceRequest({ secret, headers, body });
      return verified.isOk ? Response.json(MAIL_SERVICE_STATUS) : errorAnswer(verified.error);
    }
    mailRequestSchema().parse(JSON.parse(body));
    const mail = receiveMail({ secret, headers, body });
    if (!mail.isOk) return errorAnswer(mail.error);
    if (failing !== undefined) return failing();
    if (!delivered.some(({ id }) => id === mail.value.id)) delivered.push(mail.value);
    return new Response(null, { status: 202 });
  };

  const fetch: IMailServiceFetch = async (input, init) => {
    const path = new URL(input).pathname.replace(/^\/api\/mail-fake\/v1/u, "");
    const method = init.method ?? "GET";
    headers = Object.fromEntries(new Headers(init.headers));
    const response = answer(path, method, typeof init.body === "string" ? init.body : "");
    received.push(`${method} ${path} ${response.status}`);
    const schema = responseSchemaOf(path, method.toLowerCase(), response.status);
    if (schema === undefined)
      throw new Error(`The contract documents no ${response.status} of ${method} ${path}.`);
    if (schema !== null) schema.parse(await response.clone().json());
    return response;
  };

  return {
    fetch,
    delivered,
    received,
    lastHeaders: () => headers,
    answerWith: (response) => {
      failing = response;
    },
  };
}
