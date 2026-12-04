CREATE TABLE IF NOT EXISTS "leads_buscador" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"nome" text NOT NULL,
	"email" text NOT NULL,
	"empresa" text NOT NULL,
	"cargo" text,
	"telefone" text,
	"contexto" jsonb,
	"consentimento_em" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "leads_buscador_email" ON "leads_buscador" USING btree (lower("email"));
