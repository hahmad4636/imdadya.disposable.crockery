import type { Metadata } from "next";
import { Afacad_Flux, Instrument_Sans, Spline_Sans_Mono } from "next/font/google";
import { StoreProvider } from "@/components/StoreProvider";
import "./globals.css";

const afacadFlux = Afacad_Flux({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-afacad-flux",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-spline-sans-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Imdadiya Center Disposable Crockery | Wholesale & Retail Store Pakistan",
  description:
    "Shop hygienic, food-grade disposable plates, cups, glasses, cutlery, food containers, aluminum foil, tissue papers, ice cream cups, and wooden sticks at wholesale and retail prices across Pakistan. Cash on delivery available.",
  keywords: [
    "disposable crockery Pakistan",
    "wholesale disposable plates",
    "paper cups Pakistan",
    "food containers",
    "aluminum foil",
    "Imdadiya Center",
    "catering supplies Pakistan",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${afacadFlux.variable} ${instrumentSans.variable} ${splineSansMono.variable}`}
    >
      <body className="min-h-screen bg-background text-on-background antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
