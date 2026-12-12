import { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/booking" },
  title: { absolute: "Book Direct | Ikad Hotels Victoria Island & Yaba, Lagos" },
  description: "Book direct at Ikad Hotels, Lagos: suites in Victoria Island from ₦40,000 and rooms in Yaba from ₦25,000 per night, with 24/7 power and free Wi-Fi.",
  keywords: "hotel booking, Lagos hotels, Victoria Island hotel, Yaba hotel, luxury accommodation, book hotel online",
  openGraph: {
    title: "Book Your Stay | Ikad Hotels",
    description: "Discover and reserve your perfect hotel in Lagos. Premium locations at affordable prices.",
    url: "/booking",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ikad Hotels Victoria Island Reception",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Book Your Stay | Ikad Hotels",
    description: "Discover and reserve your perfect hotel in Lagos",
    images: ["/og-image.jpg"],
  },
};

export default function BookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
