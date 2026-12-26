import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";
import { consistencyHeader } from "./consistencyHeader.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { readPlatformDocument } from "./readPlatformDocument.ts";
import { toResource } from "./toResource.ts";
import { JSON_API_CONTENT } from "../constants/JSON_API_CONTENT.ts";
import type { IEvaluateArgs } from "../interfaces/IEvaluateArgs.ts";
import type { IEvaluation } from "../interfaces/IEvaluation.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import { evaluationSchema } from "../schemas/evaluationSchema.ts";

/** Most checks of one evaluation. */
const MAX_CHECKS = 500;

/** The operations, as errors about their answers name them. */
const EVALUATE = "POST /authz/evaluations";
const EVALUATE_SUBJECTS = "POST /authz/subject-evaluations";

/**
 * `POST /authz/evaluations` or, when a check names a subject,
 * `/authz/subject-evaluations`: whether each check is allowed, in the order
 * of the checks.
 *
 * @param api - The openapi-fetch client of the platform.
 * @param input - The checks and the consistency of the read.
 * @returns One result per check.
 */
export async function evaluatePermissions(
  api: IPlatformApi,
  input: IEvaluateArgs,
): Promise<IResult<readonly boolean[], IApiError>> {
  const { checks } = input;
  if (checks.length < 1 || checks.length > MAX_CHECKS) {
    return err(
      platformError("bad_request", `An evaluation takes 1 to ${MAX_CHECKS} checks, not ${checks.length}.`),
    );
  }
  const isAboutSubjects = checks.some((check) => check.subject !== undefined);
  const operation = isAboutSubjects ? EVALUATE_SUBJECTS : EVALUATE;
  const results = await readEvaluation(api, input, isAboutSubjects);
  if (!results.isOk) return results;
  if (!Array.isArray(results.value)) return err(malformedAnswer(operation));
  if (results.value.length !== checks.length) {
    return err({
      ...platformError(
        "internal",
        `The platform answered ${results.value.length} results to ${checks.length} checks.`,
      ),
      status: 502,
    });
  }
  return ok(results.value.map((result) => result.isAllowed));
}

/** Sends an evaluation and reads the results of its answer. */
function readEvaluation(
  api: IPlatformApi,
  input: IEvaluateArgs,
  isAboutSubjects: boolean,
): Promise<IResult<IEvaluation["results"], IApiError>> {
  const operation = isAboutSubjects ? EVALUATE_SUBJECTS : EVALUATE;
  const type = isAboutSubjects ? "subject-evaluations" : "evaluations";
  const params = { header: consistencyHeader(input.consistency) };
  const asked = input.checks.map(({ resource, permission, subject }) => ({
    resource,
    permission,
    ...(subject === undefined ? {} : { subject }),
  }));
  return readPlatformDocument(
    () =>
      isAboutSubjects
        ? api.POST("/api/platform/v1/authz/subject-evaluations", {
            params,
            headers: JSON_API_CONTENT,
            body: { data: { type: "subject-evaluations", attributes: { checks: asked } } },
          })
        : api.POST("/api/platform/v1/authz/evaluations", {
            params,
            headers: JSON_API_CONTENT,
            body: { data: { type: "evaluations", attributes: { checks: asked } } },
          }),
    operation,
    (value) => {
      const evaluation = toResource(value, { operation, type, schema: evaluationSchema });
      return evaluation.isOk ? ok(evaluation.value.results) : evaluation;
    },
  );
}
