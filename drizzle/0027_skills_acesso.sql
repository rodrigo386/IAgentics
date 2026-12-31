CREATE TABLE IF NOT EXISTS "skills_kv" (
	"chave" text PRIMARY KEY NOT NULL,
	"valor" text NOT NULL,
	"expira_em" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "skills_kv_expira_em" ON "skills_kv" USING btree ("expira_em");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "skills_cadastros" (
	"email" text PRIMARY KEY NOT NULL,
	"aceita_contato" boolean DEFAULT false NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"ultimo_acesso_em" timestamp with time zone DEFAULT now() NOT NULL,
	"origem" text NOT NULL
);
