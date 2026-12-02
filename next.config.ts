import type { NextConfig } from "next";
import { agentHeaders } from "./src/lib/agentic/headers";

const nextConfig: NextConfig = {
  // The Open Payments SDK loads OpenAPI spec files from disk at runtime, so it must not be bundled,
  // and its spec files must be shipped with every server route.
  serverExternalPackages: ["@interledger/open-payments", "pg"],
  // Open Agentic Web: the public agent files (manifests, network files) may be read by other sites.
  async headers() {
    return agentHeaders();
  },
  // The shop page uses relative paths (./shop.js), so it must open as /agent-shop/index.html.
  async redirects() {
    return [{ source: "/agent-shop", destination: "/agent-shop/index.html", permanent: false }];
  },
  outputFileTracingIncludes: {
    "/api/**/*": ["./node_modules/@interledger/open-payments/dist/openapi/specs/**/*"],
  },
};

export default nextConfig;
