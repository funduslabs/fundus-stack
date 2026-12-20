ALTER TABLE "platform"."identity_session" ADD COLUMN "amr" jsonb;--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" DROP COLUMN "nonce";--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" DROP COLUMN "code_verifier";