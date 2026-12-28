import type { Metadata } from "next";
import { rogLyonsType, poppins } from "@/lib/fonts";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { I18nProvider } from "@/lib/i18n/provider";
import { Snowfall } from "@/components/snowfall";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://borecbasketball.mk"),
  title: {
    default: "Борец Баскет | Borec Basketball",
    template: "%s | Борец Баскет",
  },
  description: "Официјална веб-страница на КК Борец Баскет од Велес, Македонија.",
  openGraph: {
    title: "Борец Баскет | Borec Basketball",
    description: "Официјална веб-страница на КК Борец Баскет од Велес, Македонија.",
    url: "https://borecbasketball.mk",
    siteName: "Борец Баскет",
    locale: "mk_MK",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mk" className={`${rogLyonsType.variable} ${poppins.variable}`}>
      <body className="overflow-x-hidden">
        <I18nProvider>
          <Navbar />
          <main className="pt-16">{children}</main>
          <Footer />
          <Snowfall />
          <Analytics />
        </I18nProvider>
      </body>
    </html>
  );
}
