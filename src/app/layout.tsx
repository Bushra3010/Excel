import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/store";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSettings();
  return {
    title: {
      default: `${site.name}: ${site.tagline}`,
      template: `%s | ${site.name}`,
    },
    description: site.description,
    icons: { icon: "/brand/excel-admission-logo.png" },
    openGraph: {
      title: `${site.name}: ${site.tagline}`,
      description: site.description,
      siteName: site.name,
      locale: "en_IN",
      type: "website",
      images: ["/brand/excel-admission-logo.png"],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={poppins.variable}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
