"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { rotaComMedicao, useCookies } from "@/lib/cookies";
import { GA_ID } from "@/lib/ga";

/**
 * Google Analytics 4 (gtag.js), só depois do aceite no aviso de cookies
 * (lib/cookies.ts, 2026-12-30) e só nas rotas públicas: /app e /admin ficam
 * sem rastreador de terceiro, a mesma fronteira do Beacon interno. Trocas de
 * rota no cliente são reportadas pelo enhanced measurement do GA4 (history
 * change), então um gtag('config') único basta.
 */
export function GoogleAnalytics() {
  const pathname = usePathname();
  const cookies = useCookies();
  if (cookies !== "aceitou" || !rotaComMedicao(pathname)) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="gtag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}
