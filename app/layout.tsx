import type { Metadata, Viewport } from "next";
import Script from "next/script";
import {
  Geist,
  Geist_Mono,
  Newsreader,
  Instrument_Serif,
  Space_Grotesk,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import "katex/dist/katex.min.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const SITE_URL = "https://calcmethods.vercel.app";
const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
  process.env.GA_MEASUREMENT_ID ||
  "G-S23Q4YKQMC";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};
const GOOGLE_VERIFICATION =
  process.env.GOOGLE_SITE_VERIFICATION ||
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  "VUTBTMjqNWjospSQhLySbG-ynkcyP_oaxhyNNsQTesE";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CalcMethods | Computational Methods (ES-201) Visual Studio & IPU PYQs",
    template: "%s | CalcMethods",
  },
  description:
    "Interactive Computational Methods (ES-201) exam studio built by Tanmay Jain. Learn Bisection, Newton-Raphson, Secant, Lagrange, Simpson, Romberg, Gauss Quadrature, LU & RK4 with live graphs, solved IPU PYQs (2022–2026), notes, and timed mock exams.",
  keywords: [
    "CalcMethods",
    "Computational Methods",
    "ES-201",
    "IPU PYQ",
    "GGSIPU Computational Methods",
    "Numerical Methods Visualizer",
    "Newton Raphson visual",
    "Bisection method calculator",
    "Romberg integration steps",
    "Tanmay Jain",
  ],
  authors: [{ name: "Tanmay Jain", url: "https://www.linkedin.com/in/tanmay-jain-dev/" }],
  creator: "Tanmay Jain",
  publisher: "Tanmay Jain",
  applicationName: "CalcMethods",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "CalcMethods",
    title: "CalcMethods | Computational Methods (ES-201) Visual Studio",
    description:
      "Interactive numerical methods studio with visual convergence graphs, step tables, calculator guides, solved GGSIPU PYQs, notes, and Exam Marathon. Built by Tanmay Jain.",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "CalcMethods: Computational Methods (ES-201) Visual Studio by Tanmay Jain",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CalcMethods | Computational Methods (ES-201) Visual Studio",
    description:
      "Learn Computational Methods (ES-201) visually with interactive graphs, calculator guides, solved IPU PYQs & Exam Marathon. Built by Tanmay Jain.",
    images: [`${SITE_URL}/og-image.png`],
    creator: "Tanmay Jain",
  },
  verification: GOOGLE_VERIFICATION ? { google: GOOGLE_VERIFICATION } : undefined,
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#author`,
      name: "Tanmay Jain",
      url: "https://www.linkedin.com/in/tanmay-jain-dev/",
      sameAs: [
        "https://www.linkedin.com/in/tanmay-jain-dev/",
        "https://github.com/TanmayJain-dev",
      ],
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: "Maharaja Agrasen Institute of Technology (GGSIPU)",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "CalcMethods",
      alternateName: "CalcMethods | Computational Methods (ES-201)",
      url: SITE_URL,
      author: { "@id": `${SITE_URL}/#author` },
      creator: { "@id": `${SITE_URL}/#author` },
      copyrightHolder: { "@id": `${SITE_URL}/#author` },
      inLanguage: "en-IN",
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: "CalcMethods Studio",
      url: `${SITE_URL}/studio`,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      author: { "@id": `${SITE_URL}/#author` },
      creator: { "@id": `${SITE_URL}/#author` },
      about: {
        "@type": "Course",
        name: "Computational Methods (ES-201)",
        courseCode: "ES-201",
        provider: {
          "@type": "Person",
          "@id": `${SITE_URL}/#author`,
        },
      },
    },
  ],
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = window.localStorage.getItem('calcmethods-theme');
    var t = (saved === 'dark' || saved === 'light') ? saved : 'light';
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} ${instrumentSerif.variable} ${spaceGrotesk.variable} ${plusJakartaSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg-workspace)] text-[var(--ink-primary)]">
        {children}
        <Analytics />
        {GA_MEASUREMENT_ID ? <GoogleAnalytics gaId={GA_MEASUREMENT_ID} /> : null}
        <Script src="https://tjstats.vercel.app/sdk.js" data-site="calcmethods" strategy="afterInteractive" />
      </body>
    </html>
  );
}
