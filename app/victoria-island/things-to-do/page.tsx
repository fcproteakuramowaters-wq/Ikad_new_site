import type { Metadata } from "next";
import AreaGuide from "@/components/AreaGuide";
import { HOTELS } from "@/lib/hotels";
import { VI_PLACES, VI_TIPS } from "@/lib/neighbourhood";

const hotel = HOTELS["victoria-island"];
const PATH = "/victoria-island/things-to-do";

export const metadata: Metadata = {
  title: { absolute: "Things to Do in Victoria Island, Lagos: A Local Guide | Ikad Hotels" },
  description:
    "Beaches, art, culture and business hubs near Victoria Island, Lagos: Landmark Beach, Eko Atlantic, Terra Kulture, Lekki Conservation Centre and more, with travel times and local tips from Ikad Hotel & Suites.",
  alternates: { canonical: PATH },
  openGraph: {
    title: "Things to Do in Victoria Island, Lagos",
    description: "A local guide to beaches, culture and business around Victoria Island, from the team at Ikad Hotel & Suites.",
    url: PATH,
    type: "article",
    images: [{ url: "/og-victoria-island.jpg", width: 1200, height: 630, alt: "Ikad Hotel & Suites, Victoria Island" }],
  },
};

export default function ThingsToDo() {
  return (
    <AreaGuide
      hotelKey="victoria-island"
      path={PATH}
      areaName="Victoria Island"
      headline="Things to Do in Victoria Island, Lagos: A Local Guide"
      intro={`Victoria Island is where Lagos does business by day and comes alive by night. Here are our team's favourite beaches, galleries and landmarks within easy reach of ${hotel.name}.`}
      places={VI_PLACES}
      tips={VI_TIPS}
      categories={["Beach & leisure", "Culture", "Business", "Getting around"]}
      ogImage="/og-victoria-island.jpg"
      closingTitle="Stay at the centre of it all"
      closingText={`${hotel.name} is by the Eko Hotel Roundabout, with rooms from ${hotel.fromPrice} per night, 24/7 power and free Wi-Fi.`}
    />
  );
}
