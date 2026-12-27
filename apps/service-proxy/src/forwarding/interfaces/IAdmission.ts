import type { IGrantedAdmission } from "./IGrantedAdmission.ts";

/** The answer of `service-platform` to the question whether a call to a product may go on. */
export type IAdmission =
  | IGrantedAdmission
  | {
      /** The call may not go on. */
      readonly isGranted: false;
      /** The answer of `service-platform`, which is the answer to the client. */
      readonly answer: Response;
    };
