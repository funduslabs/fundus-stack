import type { Application } from "@fundusstack/platform-sdk";

/** The attributes of an application, as `GET /organization/applications/{id}` answers them. */
export type IApplicationAttributes = Omit<Application, "id">;
