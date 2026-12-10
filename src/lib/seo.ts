import type { Metadata } from "next";

/** Canonical production origin — always non-www, no trailing slash on origin. */
export const SITE_ORIGIN = "https://skyglass-iptv.com";

export const SITE_NAME = "Sky Glass IPTV";

export const SITE_TITLE =
  "Sky Glass IPTV Premium UK | 27,000+ Channels, £40/Year";

export const SITE_DESCRIPTION =
  "Explore Skyglass IPTV Premium in the UK: 27,000+ live channel entries and 120,000+ films and series on demand. Plans start at £12; 12 months costs £40.";

/**
 * Canonical route paths (always trailing slash).
 *
 * Homepage lives at `/sky-glass-iptv-premium/` (root `/` permanently redirects here).
 * Commercial pages use evergreen slugs; older dated WordPress URLs 301 here.
 */
export const ROUTES = {
  home: "/sky-glass-iptv-premium/",
  subscription: "/buy-skyglass-subscription/",
  installation: "/glass-installation-guide/",
  devices: "/sky-glass-iptv-supported-devices/",
  reviews: "/sky-glass-iptv-reviews/",
  reseller: "/skyglass-iptv-reseller-panel/",
  contact: "/contact-skyglass-support/",
  about: "/about/",
  blog: "/blog/",
  terms: "/terms-and-conditions/",
  privacy: "/privacy-policy/",
  refunds: "/refund-policy/",
  dmca: "/dmca-policy/",
} as const;

/**
 * Prefer explicit env in preview/staging; production always resolves to non-www.
 * Strips trailing slash and any accidental www. prefix from the origin.
 */
export function getSiteOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_ENV === "production"
      ? SITE_ORIGIN
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : SITE_ORIGIN);

  try {
    const url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
    }
    return url.origin;
  } catch {
    return SITE_ORIGIN;
  }
}

/** True when the last path segment looks like a static file (e.g. sitemap.xml). */
function hasFileExtension(pathname: string): boolean {
  const last = pathname.split("/").filter(Boolean).pop() ?? "";
  return /\.[a-z0-9]+$/i.test(last);
}

/** Ensure path is absolute pathname with trailing slash (except file URLs). */
export function canonicalPath(path: string): string {
  if (!path || path === "/") return ROUTES.home;
  const trimmed = path.startsWith("/") ? path : `/${path}`;
  const withoutQuery = trimmed.split("?")[0]?.split("#")[0] ?? trimmed;
  if (hasFileExtension(withoutQuery)) {
    return withoutQuery.endsWith("/")
      ? withoutQuery.slice(0, -1)
      : withoutQuery;
  }
  return withoutQuery.endsWith("/") ? withoutQuery : `${withoutQuery}/`;
}

/** Absolute canonical URL (non-www + trailing slash on page paths). */
export function absoluteUrl(path: string = ROUTES.home): string {
  const origin = getSiteOrigin();
  const pathname = canonicalPath(path);
  return `${origin}${pathname}`;
}

export type BreadcrumbItem = {
  name: string;
  path: string;
};

export function buildBreadcrumbJsonLd(items: readonly BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

type PageSeoInput = {
  title: string;
  description: string;
  path: string;
  /** When true, skip the root title template (title already includes brand). */
  absoluteTitle?: boolean;
};

export function buildPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: PageSeoInput): Metadata {
  const pathname = canonicalPath(path);
  const url = absoluteUrl(pathname);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: pathname,
    },
    openGraph: {
      type: "website",
      locale: "en_GB",
      url,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: "/opengraph-image.png",
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} – Official IPTV App`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/opengraph-image.png"],
    },
  };
}

export type SitePage = {
  title: string;
  description: string;
  path: string;
  breadcrumbs: readonly BreadcrumbItem[];
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
  /** When false, omit from sitemap (e.g. temporarily noindex pages). */
  includeInSitemap?: boolean;
};

export const SITE_PAGES: readonly SitePage[] = [
  {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path: ROUTES.home,
    breadcrumbs: [{ name: "Home", path: ROUTES.home }],
    changeFrequency: "weekly",
    priority: 1,
  },
  {
    title: "Sky Glass IPTV Premium | Plans from £12, 12 Months £40",
    description:
      "Compare Sky Glass IPTV Premium plans from £12. 27,000+ live channel entries, 120,000+ films and series, and 12 months for £40 with one simultaneous connection.",
    path: ROUTES.subscription,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Subscription Plans", path: ROUTES.subscription },
    ],
    changeFrequency: "weekly",
    priority: 0.9,
  },
  {
    title: "Sky Glass Installation Guide UK | Downloader Code 2245820",
    description:
      "Install the Sky Glass App on a compatible Firestick or Android-based device. Use Sky Glass Downloader Code 2245820, then sign in with your account details.",
    path: ROUTES.installation,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Installation Guide", path: ROUTES.installation },
    ],
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    title: "Sky Glass IPTV Supported Devices – Firestick, TV & Mobile",
    description:
      "Check Sky Glass IPTV compatibility for Firestick, Android TV, Samsung, LG, Apple TV, iPhone, Windows, Mac, MAG, Formuler and other devices.",
    path: ROUTES.devices,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Supported Devices", path: ROUTES.devices },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass IPTV Reseller Panel | Credits Never Expire",
    description:
      "Explore the Sky Glass IPTV reseller panel, non-expiring credits and package options. Get wholesale pricing, trial limits and setup help on WhatsApp.",
    path: ROUTES.reseller,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Reseller Panel", path: ROUTES.reseller },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass IPTV Reviews UK – Customer Feedback",
    description:
      "Sky Glass IPTV customer reviews will be published here once verified. Check back for feedback by device, plan and setup experience.",
    path: ROUTES.reviews,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Reviews", path: ROUTES.reviews },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
    includeInSitemap: false,
  },
  {
    title: "Sky Glass Support | Contact Us on WhatsApp 24/7",
    description:
      "Contact Sky Glass support on WhatsApp for account access, setup, payments and renewals. Support is available 24 hours a day; we reply as soon as possible.",
    path: ROUTES.contact,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Contact", path: ROUTES.contact },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "About Sky Glass IPTV – UK Service, Setup & Support",
    description:
      "Learn about Sky Glass IPTV UK, including subscription plans, supported devices, installation guidance, customer support and service standards.",
    path: ROUTES.about,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "About", path: ROUTES.about },
    ],
    changeFrequency: "yearly",
    priority: 0.5,
  },
  {
    title: "Sky Glass IPTV Blog | Guides, Setup Tips & UK Viewing Help",
    description:
      "Read Sky Glass IPTV guides on apps, players, setup, buffering fixes and subscription tips for UK viewers.",
    path: ROUTES.blog,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
    ],
    changeFrequency: "weekly",
    priority: 0.7,
  },
  {
    title: "Sky Glass IPTV UK: Sky Glass App, Setup & Subscription Guide",
    description:
      "Explore Sky Glass IPTV in the UK, including apps, compatible players, setup steps, buffering fixes & subscription tips for better viewing at home in the UK.",
    path: "/sky-glass-iptv-in-the-uk/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "Sky Glass IPTV UK Guide",
        path: "/sky-glass-iptv-in-the-uk/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass IPTV on Fire Stick: Setup & Installation Guide UK",
    description:
      "Learn how to set up Sky Glass IPTV on Fire Stick in the UK, choose a compatible player, enter your details, and fix common streaming problems safely at home",
    path: "/sky-glass-iptv-fire-stick-uk-setup/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "Fire Stick Setup Guide",
        path: "/sky-glass-iptv-fire-stick-uk-setup/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass Downloader Code: UK Firestick Setup Guide for 2026",
    description:
      "Find the Sky Glass downloader code, learn how to use it on Firestick, install the app safely and connect your Premium subscription with this simple UK guide.",
    path: "/sky-glass-downloader-code/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "Downloader Code Guide",
        path: "/sky-glass-downloader-code/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass IPTV Username and Password: Firestick Setup Guide",
    description:
      "Need your Sky Glass IPTV username and password? Learn how to get your login, enter it on Firestick, and fix common sign-in problems with this easy UK guide!",
    path: "/sky-glass-iptv-username-and-password-guide/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "Username & Password Guide",
        path: "/sky-glass-iptv-username-and-password-guide/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass Android App: Download & Install IPTV on Android TV",
    description:
      "Learn how to download the Sky Glass IPTV Android app on phones, tablets, and Android TV, install it with Downloader code 2245820, and sign in safely.",
    path: "/sky-glass-android-app-download/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "Android App Download",
        path: "/sky-glass-android-app-download/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Buy Sky Glass IPTV Subscription for 12 Months at £3.33 Only",
    description:
      "Buy a Sky Glass IPTV subscription with flexible plans from £12. Compare features, check the 12-month deal, and get setup support and a free trial.",
    path: "/buy-12-month-sky-glass-iptv-subscription/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "12 Month Subscription",
        path: "/buy-12-month-sky-glass-iptv-subscription/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Your Sky Glass Keeps Buffering? 9 IPTV Sky Glass Fixes",
    description:
      "Is Sky Glass IPTV buffering or freezing? Find the causes, try practical fixes, and get help with your device, connection or subscription from our support team.",
    path: "/sky-glass-iptv-buffering-issues-and-fixes/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "Buffering Fixes",
        path: "/sky-glass-iptv-buffering-issues-and-fixes/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass IPTV Playlist Not Loading? Common Causes and Fixes",
    description:
      "Is your Sky Glass IPTV playlist not loading? Discover common causes and practical fixes for M3U errors, login problems, connection issues, and empty channels.",
    path: "/sky-glass-iptv-playlist-not-loading/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "Playlist Not Loading",
        path: "/sky-glass-iptv-playlist-not-loading/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "How to Become a Sky Glass IPTV Reseller & Grow Your Business",
    description:
      "Learn how to become a Sky Glass IPTV reseller, explore partner benefits, understand your role & review key checks before buying Sky Glass IPTV reseller panel",
    path: "/how-to-become-sky-glass-iptv-reseller/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "IPTV Reseller Guide",
        path: "/how-to-become-sky-glass-iptv-reseller/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass IPTV Playlist: Setup, Login and Common Fixes Guide",
    description:
      "Learn how a Sky Glass IPTV playlist works, how to add M3U or Xtream login details, refresh channels and fix common playlist problems on supported devices UK",
    path: "/sky-glass-iptv-playlist/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "IPTV Playlist Guide",
        path: "/sky-glass-iptv-playlist/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass IPTV on LG TV: Complete Setup Guide for UK Users",
    description:
      "Learn how to get Sky Glass IPTV on LG Smart TV in the UK. Find compatible webOS players, install an app, connect your account and fix setup issues with ease.",
    path: "/sky-glass-iptv-on-lg-tv/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "LG TV Setup Guide",
        path: "/sky-glass-iptv-on-lg-tv/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "How to Get Sky Glass IPTV on iPhone: Complete Setup Guide",
    description:
      "Learn how to get Sky Glass IPTV on iPhone in the UK. Choose an iOS player, add your login or M3U playlist, and fix common setup issues with simple steps too.",
    path: "/sky-glass-iptv-on-iphone/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "iPhone Setup Guide",
        path: "/sky-glass-iptv-on-iphone/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass IPTV on Mac & PC: Setup Guide for UK Users in 2026",
    description:
      "Find out how to get Sky Glass IPTV on Mac or PC. Install a compatible player, add your subscription details and troubleshoot common Windows and macOS issues.",
    path: "/sky-glass-iptv-on-mac-pc/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "Mac & PC Setup Guide",
        path: "/sky-glass-iptv-on-mac-pc/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass IPTV Sports: IPTV UK Sports, Leagues & Events Guide",
    description:
      "Explore sports on Sky Glass IPTV, from football and cricket to F1, rugby, boxing and tennis. Learn about leagues, live channels and sports streaming in UK.!",
    path: "/sky-glass-iptv-sports/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "Sports on Sky Glass IPTV",
        path: "/sky-glass-iptv-sports/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Premium League on IPTV/ Skyglass IPTV: Watch EPL Live in 4K",
    description:
      "Explore the Premier League on Sky Glass IPTV, UK match coverage, clubs, fixtures, compatible devices and ways to check sports channel availability for fans.",
    path: "/premier-league-on-sky-glass-iptv/",
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Blog", path: ROUTES.blog },
      {
        name: "Premier League on IPTV",
        path: "/premier-league-on-sky-glass-iptv/",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    title: "Sky Glass IPTV Terms & Conditions – Subscription Rules",
    description:
      "Read the Sky Glass IPTV terms and conditions covering UK subscriptions, trials, payments, account use, service availability, refunds and cancellation.",
    path: ROUTES.terms,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Terms & Conditions", path: ROUTES.terms },
    ],
    changeFrequency: "yearly",
    priority: 0.3,
  },
  {
    title: "Sky Glass IPTV Privacy Policy – Data, Cookies & Rights",
    description:
      "Read the Sky Glass IPTV privacy policy covering personal data, cookies, payment records, lawful processing, retention, security and your UK GDPR rights.",
    path: ROUTES.privacy,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Privacy Policy", path: ROUTES.privacy },
    ],
    changeFrequency: "yearly",
    priority: 0.3,
  },
  {
    title: "Sky Glass IPTV Refund Policy – Eligibility & Requests",
    description:
      "Read the Sky Glass IPTV refund policy, including cancellation rights, seven-day technical review eligibility, exclusions and how to submit a request.",
    path: ROUTES.refunds,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "Refund Policy", path: ROUTES.refunds },
    ],
    changeFrequency: "yearly",
    priority: 0.3,
  },
  {
    title: "Sky Glass IPTV DMCA Policy – Copyright Notices",
    description:
      "Read the Sky Glass IPTV DMCA policy and learn how to submit a valid copyright notice, what information is required and how counter-notices work.",
    path: ROUTES.dmca,
    breadcrumbs: [
      { name: "Home", path: ROUTES.home },
      { name: "DMCA Policy", path: ROUTES.dmca },
    ],
    changeFrequency: "yearly",
    priority: 0.3,
  },
];
