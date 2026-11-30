CREATE TABLE "platform"."directory_team" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"external_id" text,
	"managed_by" text,
	"parent_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "directory_team_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."directory_team" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."directory_team" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."directory_team_member" (
	"tenant_id" text NOT NULL,
	"team_id" text NOT NULL,
	"member_type" text NOT NULL,
	"member_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "directory_team_member_tenant_id_team_id_member_type_member_id_pk" PRIMARY KEY("tenant_id","team_id","member_type","member_id")
);
--> statement-breakpoint
ALTER TABLE "platform"."directory_team_member" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."directory_team_member" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."directory_invitation" ADD COLUMN "teams" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."directory_invitation" ADD COLUMN "revoked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "platform"."directory_team" ADD CONSTRAINT "directory_team_tenant_id_parent_id_directory_team_tenant_id_id_fk" FOREIGN KEY ("tenant_id","parent_id") REFERENCES "platform"."directory_team"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform"."directory_team_member" ADD CONSTRAINT "directory_team_member_tenant_id_team_id_directory_team_tenant_id_id_fk" FOREIGN KEY ("tenant_id","team_id") REFERENCES "platform"."directory_team"("tenant_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "directory_team_external_id" ON "platform"."directory_team" USING btree ("tenant_id","external_id");--> statement-breakpoint
CREATE INDEX "directory_team_parent" ON "platform"."directory_team" USING btree ("tenant_id","parent_id");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."directory_team" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."directory_team_member" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));