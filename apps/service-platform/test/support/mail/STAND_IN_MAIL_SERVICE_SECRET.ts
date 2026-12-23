/** The signing secret the platform and the stand-in mail service share in the tests; a test value only. */
export const STAND_IN_MAIL_SERVICE_SECRET = `whsec_${Buffer.from("stand-in mail service secret of tests").toString("base64")}`;
