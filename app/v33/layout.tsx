import type { Metadata } from "next";
import { FAQ, SITE, UPLOAD_DATE, VIDEOS } from "./content";

export const metadata: Metadata = {
  title: "neatr — Online Booking Software for Cleaning & Home-Service Businesses",
  description:
    "Take bookings online, dispatch your team, and get paid — with a booking page customers finish in about a minute. Watch real recordings: a Control Center tour, a form customization, a live customer booking.",
  keywords:
    "online booking software, cleaning business software, home service booking system, service scheduling software, booking page for cleaning company, dispatch software, arrival windows",
  alternates: { canonical: `${SITE}/v33` },
  openGraph: {
    title: "neatr — Bookings in. Jobs dispatched. You just grow.",
    description:
      "Real recordings of the live product: see the Control Center, customize your booking form, and watch a customer book.",
    url: `${SITE}/v33`,
    siteName: "neatr",
    type: "website",
    locale: "en_US",
    images: [{ url: `https://cdn.neatr.ai/assets/images/poster-07.jpg`, width: 1600, height: 900, alt: "A customer booking a cleaning on neatr" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "neatr — Bookings in. Jobs dispatched. You just grow.",
    description: "Real recordings of the live product — from sign-up to a paid booking.",
    images: [`https://cdn.neatr.ai/assets/images/poster-07.jpg`],
  },
  robots: { index: true, follow: true },
};

export default function V33Layout({ children }: { children: React.ReactNode }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "neatr",
      url: `${SITE}/v33`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description:
        "Online booking software for cleaning and home-service businesses: booking page, dispatch, notifications, and payments.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "How to start taking online bookings with neatr",
      totalTime: "PT5M",
      step: VIDEOS.map((v, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: ["See your Control Center", "Customize your booking form", "Share your booking page"][i],
        text: v.description,
        video: {
          "@type": "VideoObject",
          name: v.name,
          description: v.description,
          contentUrl: v.src,
          thumbnailUrl: v.poster,
          duration: v.duration,
          uploadDate: UPLOAD_DATE,
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {children}
    </>
  );
}
