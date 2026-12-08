"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ensureGa, gaId, isSensitivePath, setGaDisabled } from "@/lib/analytics";

// Public IDs (they appear in the page source anyway). Override with env vars; set a value to "off" to disable.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "zpw2km5sco";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-TPVM43KL";

declare global { interface Window { dataLayer?: unknown[] } }

/**
 * Microsoft Clarity (recordings + heatmaps), Google Analytics 4 and Google Tag Manager.
 * Both load late so they don't slow the page, and neither runs on private pages.
 */
export function Analytics() {
  const path = usePathname();
  const sensitive = isSensitivePath(path);
  const [gtmAllowed, setGtmAllowed] = useState(false);

  useEffect(() => {
    if (sensitive) document.body.setAttribute("data-clarity-mask", "true"); // Clarity masks everything inside
    else document.body.removeAttribute("data-clarity-mask");
    // Tell Tag Manager when a private page is open, so tags in the container can be blocked there.
    (window.dataLayer = window.dataLayer || []).push({ event: "page_privacy", sensitive_page: sensitive });
    // Google's official opt-out switch: while true, Analytics sends nothing, including its automatic page-change hits.
    // Keeps private pages (order numbers and emails in the address) out of Analytics even when reached by clicking from a public page.
    setGaDisabled(sensitive);
    // Load Tag Manager only once the visitor is on a public page (never as the very first page of a private one).
    if (!sensitive) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGtmAllowed(true);
      // Google Analytics: load once the page has finished loading (so it never slows the page).
      const start = () => { if (gaId()) ensureGa(true); };
      if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    }
  }, [path, sensitive]);

  const clarity = CLARITY_ID && /^[a-z0-9]{6,16}$/i.test(CLARITY_ID) ? CLARITY_ID : null;
  const gtm = GTM_ID && /^GTM-[A-Z0-9]{4,12}$/.test(GTM_ID) ? GTM_ID : null;
  return (
    <>
      {clarity && (
        <Script id="ms-clarity" strategy="lazyOnload">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarity}");`}
        </Script>
      )}
      {gtm && gtmAllowed && (
        <Script id="google-tag-manager" strategy="lazyOnload">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      )}
    </>
  );
}
