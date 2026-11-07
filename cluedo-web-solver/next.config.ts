import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import type { NextConfig } from "next";

export default function nextConfig(phase: string): NextConfig {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    // In production, nginx proxies `/game-data/` to the backend instead.
    return {
      skipTrailingSlashRedirect: true,
      rewrites: async () => [
        {
          source: "/game-data/",
          destination: "http://localhost:5005/game-data/",
        },
      ],
    };
  }
  return { output: "export" };
}
