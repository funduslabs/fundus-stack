import { workerNumber } from "../workerNumber.ts";

/**
 * First address of the operator the test harness creates tenants with
 * (`Given a tenant`); listed in the test configuration. One per worker, as
 * the workers share the stand-in mail service.
 */
export const harnessOperatorEmail = `harness-operator-w${workerNumber()}@mail.test`;
