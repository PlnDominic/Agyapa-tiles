"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Public project ID (it appears in the page source anyway). Override with NEXT_PUBLIC_CLARITY_ID; set it to "off" to disable.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "zpw2km5sco";
/** Pages that show personal details: Microsoft Clarity must not record their content. */
const SENSITIVE = ["/checkout", "/track", "/account", "/login"];

/** Microsoft Clarity (session recordings + heatmaps). Loads only when NEXT_PUBLIC_CLARITY_ID is set. */
export function Analytics() {
  const path = usePathname();
  useEffect(() => {
    const sensitive = SENSITIVE.some((p) => path.startsWith(p));
    if (sensitive) document.body.setAttribute("data-clarity-mask", "true"); // Clarity masks everything inside
    else document.body.removeAttribute("data-clarity-mask");
  }, [path]);

  if (!CLARITY_ID || !/^[a-z0-9]{6,16}$/i.test(CLARITY_ID)) return null;
  return (
    <Script id="ms-clarity" strategy="lazyOnload">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
    </Script>
  );
}
