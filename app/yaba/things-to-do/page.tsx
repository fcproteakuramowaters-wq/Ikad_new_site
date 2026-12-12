import type { Metadata } from "next";
import AreaGuide from "@/components/AreaGuide";
import { HOTELS } from "@/lib/hotels";
import { YABA_PLACES, YABA_TIPS } from "@/lib/neighbourhood";

const hotel = HOTELS.yaba;
const PATH = "/yaba/things-to-do";

export const metadata: Metadata = {
  title: { absolute: "Things to Do in Yaba, Lagos: A Local Guide | Ikad Hotels" },
  description:
    "Cinema, culture and getting around from Yaba, Lagos: Ozone Cinemas, the National Theatre, Freedom Park, UNILAG, the Yaba tech hub and more, with travel times from Ikad Hotel Yaba on Borno Way.",
  alternates: { canonical: PATH },
  openGraph: {
    title: "Things to Do in Yaba, Lagos",
    description: "A local guide to Yaba and the mainland, from the team at Ikad Hotel Yaba.",
    url: PATH,
    type: "article",
    images: [{ url: "/og-yaba.jpg", width: 1200, height: 630, alt: "Ikad Hotel Yaba" }],
  },
};

export default function YabaThingsToDo() {
  return (
    <AreaGuide
      hotelKey="yaba"
      path={PATH}
      areaName="Yaba"
      headline="Things to Do in Yaba, Lagos: A Local Guide"
      intro={`Yaba is the busy, young heart of mainland Lagos: tech start-ups, universities, markets and easy access to the Island. Here is what is within reach of ${hotel.name}.`}
      places={YABA_PLACES}
      tips={YABA_TIPS}
      categories={["Leisure", "Culture", "Business", "Shopping", "Getting around"]}
      ogImage="/og-yaba.jpg"
      closingTitle="Your base on the mainland"
      closingText={`${hotel.name} is on Borno Way, close to the Third Mainland Bridge, with rooms from ${hotel.fromPrice} per night, 24/7 power and free Wi-Fi.`}
    />
  );
}
