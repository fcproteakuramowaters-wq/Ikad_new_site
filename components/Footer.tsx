import Link from "next/link";
import InstallApp from "@/components/InstallApp";
import { HOTEL_LIST } from "@/lib/hotels";
import { FacebookIcon, InstagramIcon, PinIcon, WhatsAppIcon } from "@/components/Icons";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/victoria-island", label: "Victoria Island hotel" },
  { href: "/yaba", label: "Yaba hotel" },
  { href: "/booking", label: "Book a room" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact us" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0e1520] text-white">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-2xl" style={{ fontFamily: "var(--font-playfair)" }}>Ikad Hotels</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              Boutique hotels in Victoria Island and Yaba, Lagos, built around comfort, reliability and genuine Nigerian hospitality.
            </p>
            <div className="mt-6 flex gap-3">
              <a href="https://www.facebook.com/profile.php?id=61558804720679" target="_blank" rel="noopener noreferrer" aria-label="Ikad Hotels on Facebook" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-gold hover:text-gold">
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a href="https://www.instagram.com/ikadhotels" target="_blank" rel="noopener noreferrer" aria-label="Ikad Hotels on Instagram" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-gold hover:text-gold">
                <InstagramIcon className="h-4 w-4" />
              </a>
            </div>
            <InstallApp className="mt-6 rounded-full border border-gold/60 px-5 py-2.5 text-sm font-semibold text-gold transition-colors hover:bg-gold hover:text-navy" />
          </div>

          {HOTEL_LIST.map((hotel) => (
            <div key={hotel.key} className="lg:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">{hotel.shortName}</p>
              <address className="mt-4 space-y-2 text-sm not-italic text-white/70">
                <p>
                  <Link href={hotel.path} className="font-medium text-white hover:text-gold">{hotel.name}</Link>
                </p>
                <p>{hotel.address.display}</p>
                <p><a href={`tel:${hotel.phone}`} className="hover:text-white">{hotel.phoneDisplay}</a></p>
                <p><a href={`mailto:${hotel.email}`} className="break-all hover:text-white">{hotel.email}</a></p>
                <p className="flex gap-4 pt-1">
                  <a href={hotel.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    <WhatsAppIcon className="inline h-4 w-4 align-[-3px]" /> WhatsApp
                  </a>
                  <a href={hotel.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    <PinIcon className="inline h-4 w-4 align-[-3px]" /> Directions
                  </a>
                </p>
              </address>
            </div>
          ))}

          <nav aria-label="Footer" className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Explore</p>
            <ul className="mt-4 space-y-2 text-sm text-white/70">
              {quickLinks.map((link) => (
                <li key={link.href}><Link href={link.href} className="hover:text-white">{link.label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
          <p>&copy; {currentYear} Ikad Hotels. All rights reserved.</p>
          <p className="flex gap-4">
            <Link href="/policies" className="hover:text-white">Hotel policies</Link>
            <Link href="/privacy" className="hover:text-white">Privacy policy</Link>
          </p>
          <p>Victoria Island · Yaba · Lagos, Nigeria</p>
        </div>
      </div>
    </footer>
  );
}
