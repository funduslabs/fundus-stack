import { z } from "zod";
import { manifestIssuesOf } from "./manifestIssuesOf.ts";
import { manifestObjectSchema } from "./manifestObjectSchema.ts";
import { withCurrentNames } from "./withCurrentNames.ts";

/**
 * zod schema of `<origin>/.well-known/fundus-manifest`: every member,
 * unknown members rejected, optional members defaulted, and the rules that
 * the manifest alone decides (once every member is valid). What needs the
 * platform (the configured slug, the platform version, event prefixes held
 * by other products, the SpiceDB fragment) the platform checks itself. The
 * member names of the earlier format are accepted (`withCurrentNames`).
 */
export const manifestSchema: z.ZodPreprocess<
  z.ZodObject<
    {
      slug: z.ZodString;
      name: z.ZodObject<
        {
          en: z.ZodString;
          de: z.ZodString;
        },
        z.core.$catchall<z.ZodString>
      >;
      description: z.ZodOptional<
        z.ZodObject<
          {
            en: z.ZodString;
            de: z.ZodString;
          },
          z.core.$catchall<z.ZodString>
        >
      >;
      requiredPlatformVersion: z.ZodString;
      permissions: z.ZodDefault<
        z.ZodArray<
          z.ZodObject<
            {
              name: z.ZodString;
              title: z.ZodObject<
                {
                  en: z.ZodString;
                  de: z.ZodString;
                },
                z.core.$catchall<z.ZodString>
              >;
              description: z.ZodObject<
                {
                  en: z.ZodString;
                  de: z.ZodString;
                },
                z.core.$catchall<z.ZodString>
              >;
            },
            z.core.$strict
          >
        >
      >;
      schema: z.ZodDefault<z.ZodString>;
      notifications: z.ZodDefault<
        z.ZodArray<
          z.ZodObject<
            {
              event: z.ZodString;
              title: z.ZodObject<
                {
                  en: z.ZodString;
                  de: z.ZodString;
                },
                z.core.$catchall<z.ZodString>
              >;
              body: z.ZodObject<
                {
                  en: z.ZodString;
                  de: z.ZodString;
                },
                z.core.$catchall<z.ZodString>
              >;
              fields: z.ZodOptional<z.ZodArray<z.ZodString>>;
              link: z.ZodOptional<z.ZodString>;
            },
            z.core.$strict
          >
        >
      >;
      oauthResources: z.ZodDefault<z.ZodArray<z.ZodString>>;
      manifestVersion: z.ZodOptional<z.ZodLiteral<1>>;
      version: z.ZodOptional<z.ZodString>;
      eventPrefix: z.ZodOptional<z.ZodString>;
      module: z.ZodOptional<
        z.ZodObject<
          {
            entry: z.ZodString;
          },
          z.core.$strict
        >
      >;
      navigation: z.ZodDefault<
        z.ZodArray<
          z.ZodObject<
            {
              id: z.ZodString;
              label: z.ZodObject<
                {
                  en: z.ZodString;
                  de: z.ZodString;
                },
                z.core.$catchall<z.ZodString>
              >;
              path: z.ZodString;
              icon: z.ZodString;
              permission: z.ZodOptional<z.ZodString>;
              children: z.ZodOptional<
                z.ZodArray<
                  z.ZodObject<
                    {
                      id: z.ZodString;
                      label: z.ZodObject<
                        {
                          en: z.ZodString;
                          de: z.ZodString;
                        },
                        z.core.$catchall<z.ZodString>
                      >;
                      path: z.ZodString;
                      icon: z.ZodString;
                      permission: z.ZodOptional<z.ZodString>;
                    },
                    z.core.$strict
                  >
                >
              >;
            },
            z.core.$strict
          >
        >
      >;
      commands: z.ZodDefault<
        z.ZodArray<
          z.ZodObject<
            {
              id: z.ZodString;
              label: z.ZodObject<
                {
                  en: z.ZodString;
                  de: z.ZodString;
                },
                z.core.$catchall<z.ZodString>
              >;
              path: z.ZodString;
              action: z.ZodOptional<z.ZodString>;
              icon: z.ZodString;
              keywords: z.ZodOptional<
                z.ZodObject<
                  {
                    en: z.ZodString;
                    de: z.ZodString;
                  },
                  z.core.$catchall<z.ZodString>
                >
              >;
              permission: z.ZodOptional<z.ZodString>;
            },
            z.core.$strict
          >
        >
      >;
      events: z.ZodDefault<z.ZodArray<z.ZodString>>;
      apiRoutes: z.ZodDefault<
        z.ZodArray<
          z.ZodObject<
            {
              pathPrefix: z.ZodString;
              methods: z.ZodOptional<
                z.ZodArray<
                  z.ZodEnum<{
                    GET: "GET";
                    HEAD: "HEAD";
                    POST: "POST";
                    PUT: "PUT";
                    PATCH: "PATCH";
                    DELETE: "DELETE";
                    OPTIONS: "OPTIONS";
                  }>
                >
              >;
              permission: z.ZodString;
            },
            z.core.$strict
          >
        >
      >;
      slots: z.ZodDefault<
        z.ZodObject<
          {
            offers: z.ZodDefault<
              z.ZodArray<
                z.ZodObject<
                  {
                    id: z.ZodString;
                    description: z.ZodObject<
                      {
                        en: z.ZodString;
                        de: z.ZodString;
                      },
                      z.core.$catchall<z.ZodString>
                    >;
                  },
                  z.core.$strict
                >
              >
            >;
            fills: z.ZodDefault<
              z.ZodArray<
                z.ZodObject<
                  {
                    slot: z.ZodString;
                    expose: z.ZodString;
                    targetVersion: z.ZodOptional<z.ZodString>;
                    label: z.ZodOptional<
                      z.ZodObject<
                        {
                          en: z.ZodString;
                          de: z.ZodString;
                        },
                        z.core.$catchall<z.ZodString>
                      >
                    >;
                    order: z.ZodOptional<z.ZodInt>;
                    permission: z.ZodOptional<z.ZodString>;
                  },
                  z.core.$strict
                >
              >
            >;
          },
          z.core.$strict
        >
      >;
    },
    z.core.$strict
  >
> = z.preprocess(
  withCurrentNames,
  manifestObjectSchema.superRefine(
    (manifest, context) => {
      for (const issue of manifestIssuesOf(manifest)) {
        context.addIssue({ code: "custom", path: [...issue.path], message: issue.message });
      }
    },
    // Only for a manifest whose members are each valid.
    { when: (payload) => payload.issues.length === 0 },
  ),
);
