import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * Turns what is stored of a user into their `tour-choices` resource:
 * `isAsked` only for the owner of a demo who has not answered yet, `choice`
 * only after an answer.
 *
 * @param user - The id and the stored choice of the user.
 * @returns The JSON:API resource of the choice.
 */
export function toTourChoiceResource(user: Pick<IUser, "id" | "tourChoice">): IJsonApiResource {
  const { id, tourChoice } = user;
  return {
    type: "tour-choices",
    id,
    attributes: {
      isAsked: tourChoice === "open",
      ...(tourChoice === null || tourChoice === "open" ? {} : { choice: tourChoice }),
    },
    links: { self: "/api/platform/v1/auth/me/tour-choice" },
  };
}
