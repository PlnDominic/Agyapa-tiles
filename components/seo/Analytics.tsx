"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Public IDs (they appear in the page source anyway). Override with env vars; set a value to "off" to disable.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "zpw2km5sco";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-TPVM43KL";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-NHEY5ZZHME"; // Google Analytics 4. Use ONE of GA_ID or a GA tag inside GTM, never both.
/** Pages that show personal details (names, addresses, emails in the address bar): no recording and no tag manager. */
const SENSITIVE = ["/checkout", "/track", "/account", "/login"];

declare global { interface Window { dataLayer?: unknown[]; [key: `ga-disable-${string}`]: boolean } }

/**
 * Microsoft Clarity (recordings + heatmaps), Google Analytics 4 and Google Tag Manager.
 * Both load late so they don't slow the page, and neither runs on private pages.
 */
export function Analytics() {
  const path = usePathname();
  const sensitive = SENSITIVE.some((p) => path.startsWith(p));
  const [gtmAllowed, setGtmAllowed] = useState(false);

  useEffect(() => {
    if (sensitive) document.body.setAttribute("data-clarity-mask", "true"); // Clarity masks everything inside
    else document.body.removeAttribute("data-clarity-mask");
    // Tell Tag Manager when a private page is open, so tags in the container can be blocked there.
    (window.dataLayer = window.dataLayer || []).push({ event: "page_privacy", sensitive_page: sensitive });
    // Google's official opt-out switch: while true, Analytics sends nothing, including its automatic page-change hits.
    // Keeps private pages (order numbers and emails in the address) out of Analytics even when reached by clicking from a public page.
    if (GA_ID) window[`ga-disable-${GA_ID}`] = sensitive;
    // Load Tag Manager only once the visitor is on a public page (never as the very first page of a private one).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!sensitive) setGtmAllowed(true);
  }, [path, sensitive]);

  const clarity = CLARITY_ID && /^[a-z0-9]{6,16}$/i.test(CLARITY_ID) ? CLARITY_ID : null;
  const ga = GA_ID && /^G-[A-Z0-9]{6,14}$/.test(GA_ID) ? GA_ID : null;
  const gtm = GTM_ID && /^GTM-[A-Z0-9]{4,12}$/.test(GTM_ID) ? GTM_ID : null;
  return (
    <>
      {clarity && (
        <Script id="ms-clarity" strategy="lazyOnload">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarity}");`}
        </Script>
      )}
      {ga && gtmAllowed && (
        <>
          <Script id="ga4-lib" src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="lazyOnload" />
          <Script id="ga4-init" strategy="lazyOnload">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
      {gtm && gtmAllowed && (
        <Script id="google-tag-manager" strategy="lazyOnload">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      )}
    </>
  );
}
