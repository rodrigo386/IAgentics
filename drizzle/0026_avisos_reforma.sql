CREATE TABLE IF NOT EXISTS "avisos_reforma" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"email" text NOT NULL,
	"origem" text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "avisos_reforma_email" ON "avisos_reforma" USING btree (lower("email"));
