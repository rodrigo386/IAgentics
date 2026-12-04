'use client';

import { useMemo } from 'react';
import Buscador from './Buscador';
import { criarApiHttp } from './api-http';

/** Versão para o site: fala com as rotas /api/* do próprio Next.js. */
export function BuscadorSite({ linkNexo }: { linkNexo?: string }) {
  const api = useMemo(() => criarApiHttp(), []);
  return <Buscador api={api} linkNexo={linkNexo} />;
}
