import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SkyBox — Movies, Series & Live",
    short_name: "SkyBox",
    description: "Something good is waiting.",
    start_url: "/",
    display: "standalone",
    background_color: "#07090D",
    theme_color: "#07090D",
    icons: [
      { src: "/icons/skybox.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/skybox.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
