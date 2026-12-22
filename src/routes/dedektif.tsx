import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/components/dedektif/Game";
import gameCss from "@/styles/dedektif.css?url";

export const Route = createFileRoute("/dedektif")({
  head: () => ({
    meta: [
      { title: "Bitki Dedektifi - Etnoherba" },
      {
        name: "description",
        content:
          "Gerçek mikroskop fotoğraflarıyla bitki dedektifliği: ipuçlarını bul, örnekleri karşılaştır, suçluyu yakala.",
      },
      { name: "theme-color", content: "#0a1730" },
      { property: "og:title", content: "Bitki Dedektifi - Etnoherba" },
      {
        property: "og:description",
        content: "İpuçlarını bul, mikroskop örneklerini karşılaştır ve suçluyu yakala.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: gameCss },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DotGothic16&family=Jersey+15&display=swap",
      },
    ],
  }),
  staticData: { importedDocument: { html: { lang: "tr" } } },
  component: Game,
});
