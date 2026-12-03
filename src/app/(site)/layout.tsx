import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Ticker from "@/components/Ticker";
import { RevealObserver } from "@/components/Motion";
import { SiteProvider } from "@/components/SiteProvider";
import { getSettings } from "@/lib/store";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <SiteProvider settings={settings}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Header />
      <Ticker />
      <main id="main">{children}</main>
      <Footer />
      <RevealObserver />
    </SiteProvider>
  );
}
