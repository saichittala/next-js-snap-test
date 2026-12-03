import { createClient, type SanityClient } from "@sanity/client";

export const sanityConfig = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "jl8cxcrs",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
};

/** Public read-only Sanity client (safe for Server & Client Components). */
export const sanityClient: SanityClient = createClient({
  ...sanityConfig,
  useCdn: true,
});

/** Server-only authenticated Sanity client (never import or call in browser bundles). */
export function getSanityServerClient(): SanityClient {
  if (typeof window !== "undefined") {
    throw new Error("getSanityServerClient() must only be called on the server.");
  }
  const token = process.env.SANITY_API_TOKEN?.trim();
  if (!token) {
    throw new Error("SANITY_API_TOKEN environment variable is not configured.");
  }
  return createClient({
    ...sanityConfig,
    token,
    useCdn: false,
  });
}
