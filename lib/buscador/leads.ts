import "server-only";
import { db } from "@/lib/db";
import { leadsBuscador } from "@/lib/db/schema";
import type { LeadInput } from "./types";

/** Grava o cadastro do buscador no banco do SITE (o banco do CNPJ é outro e só tem a base da Receita). */
export async function gravarLeadBuscador(l: LeadInput, demo: boolean): Promise<void> {
  await db.insert(leadsBuscador).values({
    nome: l.nome,
    email: l.email,
    empresa: l.empresa,
    cargo: l.cargo ?? null,
    telefone: l.telefone ?? null,
    contexto: { ...(l.contexto ?? {}), demo },
    consentimentoEm: new Date(),
  });
}
