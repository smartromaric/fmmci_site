import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/site/Footer";
import Nav from "@/components/site/Nav";
import Providers from "@/components/site/Providers";
import SmoothScroll from "@/components/site/SmoothScroll";
import { DEFAULT_CONTENT } from "@/lib/content";
import { DEFAULT_LOCALE, DEFAULT_THEME, THEME_STORAGE_KEY } from "@/lib/site-theme";

/**
 * Archivo porte le mot-marque : une grotesque à fort contraste de graisse,
 * proche des lettres du logo actuel. Elle sert aussi au texte courant — deux
 * familles suffisent, la seconde ne se voit que dans les étiquettes.
 */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "800"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: DEFAULT_CONTENT.meta.title,
  description: DEFAULT_CONTENT.meta.description,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07080b" },
    { media: "(prefers-color-scheme: light)", color: "#f5f5f6" },
  ],
};

/**
 * Pose le thème mémorisé avant l'hydratation. Sans ce script inline, un
 * visiteur en thème clair voit la page apparaître en noir le temps que React
 * s'hydrate.
 */
const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");document.documentElement.dataset.theme=(t==="light"||t==="dark")?t:"${DEFAULT_THEME}"}catch(e){document.documentElement.dataset.theme="${DEFAULT_THEME}"}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      data-theme={DEFAULT_THEME}
      // Le script ci-dessus change `data-theme` avant l'hydratation : sans cet
      // attribut, React signale un décalage et peut remettre la valeur du
      // serveur, ce qui fait clignoter la page.
      suppressHydrationWarning
      className={`${archivo.variable} ${mono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="bg-ink text-mist">
        <Providers>
          <SmoothScroll />
          <a
            href="#content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-accent focus:px-4 focus:py-2 focus:text-white"
          >
            {DEFAULT_CONTENT.ui.skip}
          </a>
          <Nav />
          {children}
          {/* Hors de <main> : un <footer> imbriqué ne porte pas `contentinfo`. */}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
