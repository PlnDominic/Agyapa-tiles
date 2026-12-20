import Image from "next/image";
import { NavLink as Link } from "@/components/ui/NavLink";
import { REVIEW_URL } from "@/lib/config";
import { telHref, type Settings } from "@/lib/settings";
import { MapPinIcon, PhoneIcon } from "@/components/ui/icons";

const cols = [
  { title: "Shop", links: [["All products", "/shop"], ["Polished tiles", "/shop?category=polished-tiles"], ["Rustic tiles", "/shop?category=rustic-tiles"], ["Wall tiles", "/shop?category=wall-tiles"], ["Toilets & basins", "/shop?category=toilets-basins"], ["Doors", "/shop?category=doors"]] },
  { title: "Support", links: [["Track your order", "/track"], ["Delivery & returns", "/#delivery"], ["Tile calculator", "/#calculator"], ["Contact us", "/#contact"], ["Privacy policy", "/privacy"]] },
  { title: "Account", links: [["Sign in", "/login"], ["My orders", "/account"], ["Your bag", "/cart"]] },
];

export function Footer({ settings }: { settings: Settings }) {
  return (
    <footer id="contact" className="mt-32 border-t border-steel-100 bg-steel-50">
      <div className="container-x grid gap-14 py-20 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Image src="/brand/logo-full.webp" alt="Agyapa Tiles — we serve our customers best" width={260} height={167} className="h-auto w-56 mix-blend-multiply" />
          <ul className="mt-6 space-y-2 text-sm text-steel-600">
            <li className="flex items-center gap-2"><MapPinIcon width={16} height={16} className="text-brand-600" />{settings.address}</li>
            <li className="flex items-center gap-2"><PhoneIcon width={16} height={16} className="text-brand-600" /><a href={`tel:${telHref(settings.phone)}`} className="hover:text-brand-600">{settings.phone}</a></li>
          </ul>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-sm font-semibold tracking-tight text-steel-900">{c.title}</h3>
            <ul className="mt-4 space-y-3">
              {c.links.map(([label, href]) => (
                <li key={label}><Link href={href} className="text-sm text-steel-600 transition-colors hover:text-brand-600">{label}</Link></li>
              ))}
              {c.title === "Support" && REVIEW_URL && (
                <li><a href={REVIEW_URL} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-brand-600 hover:underline">Review us on Google</a></li>
              )}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-steel-200">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-steel-600 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.store_name}. We use Microsoft Clarity and Google tools to understand how the site is used. <Link href="/privacy" className="font-medium text-steel-700 underline-offset-2 hover:text-brand-600 hover:underline">Privacy policy</Link>.</p>
          <p>
            Developed By:{" "}
            <a href="https://www.ecstasytechnologies.com" target="_blank" rel="noopener noreferrer" className="font-medium text-steel-700 transition-colors hover:text-brand-600">Ecstasy Technologies</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
