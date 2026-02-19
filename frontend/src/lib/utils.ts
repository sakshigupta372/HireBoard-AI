import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STAGES = [
  { key: "saved", label: "Saved", color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300", border: "border-l-gray-400", colBg: "bg-gray-50/50 dark:bg-gray-900/30" },
  { key: "applied", label: "Applied", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300", border: "border-l-blue-500", colBg: "bg-blue-50/30 dark:bg-blue-950/20" },
  { key: "interview", label: "Interview", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300", border: "border-l-amber-500", colBg: "bg-amber-50/30 dark:bg-amber-950/20" },
  { key: "offer", label: "Offer", color: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300", border: "border-l-green-500", colBg: "bg-green-50/30 dark:bg-green-950/20" },
  { key: "rejected", label: "Rejected", color: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300", border: "border-l-red-500", colBg: "bg-red-50/30 dark:bg-red-950/20" },
];

export function companyDomain(company: string): string {
  const clean = company.toLowerCase().replace(/[^a-z0-9]/g, "");
  const map: Record<string, string> = {
    google: "google.com", meta: "meta.com", facebook: "meta.com", apple: "apple.com",
    amazon: "amazon.com", microsoft: "microsoft.com", netflix: "netflix.com",
    tesla: "tesla.com", spotify: "spotify.com", uber: "uber.com", airbnb: "airbnb.com",
    stripe: "stripe.com", shopify: "shopify.com", twitter: "x.com", linkedin: "linkedin.com",
    salesforce: "salesforce.com", oracle: "oracle.com", ibm: "ibm.com", intel: "intel.com",
    adobe: "adobe.com", nvidia: "nvidia.com", snap: "snap.com", tiktok: "tiktok.com",
    bytedance: "bytedance.com", palantir: "palantir.com", coinbase: "coinbase.com",
    robinhood: "robinhood.com", github: "github.com", atlassian: "atlassian.com",
    slack: "slack.com", zoom: "zoom.us", dropbox: "dropbox.com", lyft: "lyft.com",
    pinterest: "pinterest.com", reddit: "reddit.com", discord: "discord.com",
    figma: "figma.com", notion: "notion.so", vercel: "vercel.com",
  };
  return map[clean] || `${clean}.com`;
}

export function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
