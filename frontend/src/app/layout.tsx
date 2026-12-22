import type { Metadata } from "next";
import { Manrope, Marcellus } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin", "latin-ext"] });
const marcellus = Marcellus({ variable: "--font-marcellus", subsets: ["latin"], weight: "400" });

const title = "Restaurant Growth OS";
const description =
  "QR ordering, the kitchen display, customer loyalty and the owner’s dashboard, connected in one platform for restaurants.";

export const metadata: Metadata = {
  // The live address, once there is one; without it the social preview image points at localhost
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, type: "website", images: ["/entrance.jpg"] },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${marcellus.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
