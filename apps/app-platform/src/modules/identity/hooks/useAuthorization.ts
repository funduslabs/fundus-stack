import { attempt } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { IAuthorization } from "../interfaces/IAuthorization.ts";
import type { IAuthorizationDocument } from "../interfaces/IAuthorizationDocument.ts";
import type { IAuthorizationRead } from "../interfaces/IAuthorizationRead.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";

/**
 * A pending authorization of this browser's session, as the consent screen
 * shows it (`GET /auth/authorizations/{id}`), read once when the screen
 * opens; nothing is read without an id.
 *
 * @param fetch The platform's `fetch` of the screens without the console.
 * @param id The `authorization` parameter of the address.
 * @returns The authorization once read, or why it could not be read.
 */
export function useAuthorization(fetch: PlatformFetch, id: string | null): IAuthorizationRead {
  const queryClient = useQueryClient();
  const [read, setRead] = useState<IAuthorizationRead>({ authorization: undefined, failure: undefined });
  useEffect(() => {
    if (id === null || id === "") return undefined;
    let isCurrent = true;
    const queryFn = async (): Promise<IAuthorization> => {
      const path = `/auth/authorizations/${encodeURIComponent(id)}`;
      const document = await sendJsonApi<IAuthorizationDocument>(fetch, { method: "GET", path });
      if (document === undefined) throw new Error("The authorization has no document.");
      return { ...document.data.attributes, id: document.data.id };
    };
    void attempt(() => queryClient.fetchQuery({ queryKey: ["identity", "authorization", id], queryFn })).then(
      (result) => {
        if (!isCurrent) return;
        setRead(
          result.isOk
            ? { authorization: result.value, failure: undefined }
            : { authorization: undefined, failure: result.error },
        );
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [fetch, id, queryClient]);
  return read;
}
