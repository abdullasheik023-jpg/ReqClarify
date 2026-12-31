import type { PlatformType } from "./schemas";

export const PLATFORM_TYPES: PlatformType[] = [
  { id: "web-app", label: "Web application", noun: "web app" },
  { id: "mobile-app", label: "Mobile app", noun: "mobile app" },
  { id: "internal-tool", label: "Internal tool", noun: "internal tool" },
  { id: "website", label: "Website", noun: "website" },
  { id: "api", label: "API or integration", noun: "integration" },
  { id: "automation", label: "Automation or workflow", noun: "automation" },
];

export const UNKNOWN_PLATFORM: PlatformType = {
  id: "unknown",
  label: "Not specified",
  noun: "project",
};

export const PLATFORM_BY_ID: Record<string, PlatformType> = Object.fromEntries(
  PLATFORM_TYPES.map((platform) => [platform.id, platform]),
);

export const PLATFORM_DETAILS: Record<string, { description: string; constraint: string }> = {
  "web-app": {
    description: "Browser-based and used on desktop and mobile.",
    constraint: "Web application — runs in the browser on desktop and mobile.",
  },
  "mobile-app": {
    description: "Installed on iOS and/or Android phones.",
    constraint: "Mobile app — installed on iOS and/or Android phones.",
  },
  "internal-tool": {
    description: "Used by staff rather than the general public.",
    constraint: "Internal tool — used by staff, not the general public.",
  },
  website: {
    description: "A public site focused on information and enquiries.",
    constraint: "Website — public-facing, focused on information and enquiries.",
  },
  api: {
    description: "Connects or automates systems rather than serving an interface.",
    constraint: "API or integration — connects systems rather than serving an interface.",
  },
  automation: {
    description: "Automates a manual process.",
    constraint: "Automation — replaces a manual process with automated steps.",
  },
};
