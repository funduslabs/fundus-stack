CREATE TABLE "platform"."access_assignment" (
	"tenant_id" text NOT NULL,
	"kind" text NOT NULL,
	"target_id" text NOT NULL,
	"subject_type" text NOT NULL,
	"subject_id" text NOT NULL,
	"include_subteams" boolean DEFAULT false NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "access_assignment_tenant_id_kind_target_id_subject_type_subject_id_pk" PRIMARY KEY("tenant_id","kind","target_id","subject_type","subject_id")
);
--> statement-breakpoint
ALTER TABLE "platform"."access_assignment" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."access_assignment" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."access_role" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"built_in" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "access_role_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."access_role" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."access_role" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."access_role_permission" (
	"tenant_id" text NOT NULL,
	"role_id" text NOT NULL,
	"permission_id" text NOT NULL,
	CONSTRAINT "access_role_permission_tenant_id_role_id_permission_id_pk" PRIMARY KEY("tenant_id","role_id","permission_id")
);
--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" ADD CONSTRAINT "access_role_permission_tenant_id_role_id_access_role_tenant_id_id_fk" FOREIGN KEY ("tenant_id","role_id") REFERENCES "platform"."access_role"("tenant_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "access_assignment_subject" ON "platform"."access_assignment" USING btree ("tenant_id","subject_type","subject_id");--> statement-breakpoint
CREATE UNIQUE INDEX "access_role_name" ON "platform"."access_role" USING btree ("tenant_id","name");--> statement-breakpoint
CREATE UNIQUE INDEX "access_role_built_in" ON "platform"."access_role" USING btree ("tenant_id","built_in");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."access_assignment" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."access_role" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."access_role_permission" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));