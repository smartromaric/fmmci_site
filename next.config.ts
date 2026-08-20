import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // La pastille de dev se pose en bas a gauche, pile sur le releve de camera du
  // hero, et pollue la planche de captures.
  devIndicators: false,
};

export default nextConfig;
