import type { Metadata } from "next";
import { getSettings } from "@/lib/store";
import { telHref } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Agyapa Tiles collects, uses and protects your personal information when you browse, order and pay on our website.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "8 December 2026";

const H = ({ children }: { children: React.ReactNode }) => <h2 className="t-3 mt-12">{children}</h2>;
const P = ({ children }: { children: React.ReactNode }) => <p className="mt-3 leading-relaxed text-steel-700">{children}</p>;
const L = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-steel-700">{items.map((i, n) => <li key={n}>{i}</li>)}</ul>
);

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <div className="container-narrow pb-10 pt-14 md:pt-20">
      <p className="eyebrow">Legal</p>
      <h1 className="t-1 mt-3">Privacy policy</h1>
      <p className="mt-4 text-sm text-steel-500">Last updated {UPDATED}</p>
      <P>
        This policy explains what personal information {s.store_name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects when you use our website, why we collect it, who we share it with and what choices you have.
        We handle personal data in line with Ghana&rsquo;s Data Protection Act, 2012 (Act 843).
      </P>

      <H>What we collect</H>
      <L items={[
        <><b>When you place an order:</b> your name, email address, phone number, delivery address (street, town, region and landmark), any delivery notes, the items you ordered and the status of your order and payment.</>,
        <><b>If you create an account:</b> your name, phone number, email address and a password. Your password is stored in scrambled form by our sign-in provider, so we cannot see it.</>,
        <><b>When you pay:</b> payment is made on Hubtel&rsquo;s secure page. We never see or store your card number or Mobile Money PIN. Hubtel confirms to us whether the payment succeeded, the amount, a transaction reference and the mobile number used to pay.</>,
        <><b>When you browse:</b> which pages you visit, clicks and scrolling, your device and browser type, and your approximate location (from your internet address). We collect this with Microsoft Clarity and Google tools (see below).</>,
        <><b>In your browser:</b> the items in your shopping bag are kept on your own device so they are still there when you return.</>,
      ]} />

      <H>How we use it</H>
      <L items={[
        "To take, confirm, prepare and deliver your order, and to contact you about it.",
        "To confirm your payment and keep our accounting records.",
        "To let you track your orders and, if you have an account, see them in one place.",
        "To answer your questions and look after you as a customer.",
        "To understand how the website is used and make it faster and easier to use.",
        "To prevent fraud and abuse, and to meet our legal obligations.",
      ]} />

      <H>Analytics: Microsoft Clarity and Google</H>
      <P>
        We use Microsoft Clarity to see how visitors use our public pages, through anonymous session recordings and heatmaps. Clarity uses cookies and similar technology.
        We switch off the recording of what is shown on our checkout, order-tracking, account and sign-in pages, and the admin area is never recorded.
        You can read how Microsoft handles this data in the <a className="font-medium text-brand-600 hover:underline" href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">Microsoft Privacy Statement</a>.
        You can also block cookies in your browser settings; the site will still work.
      </P>
      <P>
        We also use Google Tag Manager, which loads measurement tools that we set up, such as Google Analytics, to count visits and see which pages and products are popular.
        These tools use cookies and may send information such as the pages you view, your device and your approximate location to Google.
        We do not load them on our checkout, order-tracking, account and sign-in pages. When a payment is confirmed, we record the sale in Google Analytics (order number, items and amount only, never your name, email, phone number or address). See <a className="font-medium text-brand-600 hover:underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses information from sites that use its services</a>.
      </P>

      <H>Who we share it with</H>
      <P>We do not sell your personal information. We share it only with the people and services we need to run the shop:</P>
      <L items={[
        <><b>Hubtel</b>, to process your Mobile Money or card payment.</>,
        <><b>Our email provider</b>, to send your order confirmation to the email address you gave us.</>,
        <><b>Supabase</b>, which hosts our database and handles sign-in.</>,
        <><b>Vercel</b>, which hosts the website.</>,
        <><b>Microsoft</b>, for Clarity analytics, and <b>Google</b>, for Tag Manager and any Google analytics tools we switch on.</>,
        <><b>Our delivery staff or drivers</b>, who receive your name, phone number and delivery address so they can reach you.</>,
        <>Public authorities, where the law requires it.</>,
      ]} />
      <P>Some of these providers store or process data outside Ghana. We use providers that apply their own security and privacy safeguards.</P>

      <H>How long we keep it</H>
      <P>
        We keep order and payment records for as long as we need them to deal with your order, any returns or complaints, our accounting and the law.
        Account details are kept until you ask us to delete your account.
        Analytics data is kept by Microsoft and Google according to their own retention settings.
      </P>

      <H>Your rights</H>
      <P>You may ask us to:</P>
      <L items={[
        "tell you what personal information we hold about you and give you a copy;",
        "correct information that is wrong or out of date;",
        "delete your information or your account, where we are not required to keep it;",
        "stop using your information for a particular purpose.",
      ]} />
      <P>
        To do any of this, contact us using the details below. If you are unhappy with how we have handled your information, you can complain to Ghana&rsquo;s Data Protection Commission.
      </P>

      <H>Keeping your information safe</H>
      <P>
        The website uses encrypted connections, access to customer records is limited to staff who need it, and payments are handled by Hubtel rather than on our own servers.
        No system is completely secure, so please choose a strong password and do not share it.
      </P>

      <H>Children</H>
      <P>Our website is not aimed at children, and we do not knowingly collect their personal information.</P>

      <H>Changes to this policy</H>
      <P>We may update this policy from time to time. The date at the top shows when it was last changed.</P>

      <H>Contact us</H>
      <div className="mt-3 rounded-3xl bg-steel-50 p-6 leading-relaxed text-steel-700">
        <p className="font-semibold text-steel-900">{s.store_name}</p>
        <p>{s.address}</p>
        <p>Phone: <a className="font-medium text-brand-600 hover:underline" href={`tel:${telHref(s.phone)}`}>{s.phone}</a></p>
        {s.email && <p>Email: <a className="font-medium text-brand-600 hover:underline" href={`mailto:${s.email}`}>{s.email}</a></p>}
      </div>
    </div>
  );
}
