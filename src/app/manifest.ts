import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fluência Matemática",
    short_name: "Fluência",
    description: "Atividades matemáticas para aprender jogando.",
    start_url: "/aluno",
    scope: "/",
    display: "standalone",
    background_color: "#f7f8fd",
    theme_color: "#6843d9",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
