import type { IApplication } from "@fundusstack/platform-sdk";

/** The attributes of an application, as `GET /organization/applications/{id}` answers them. */
export type IApplicationAttributes = Omit<IApplication, "id">;
