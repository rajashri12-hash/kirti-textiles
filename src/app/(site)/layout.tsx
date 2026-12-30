import { cacheLife } from "next/cache";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { SettingsProvider } from "@/components/site/SettingsProvider";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <SettingsProvider>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer year={<CurrentYear />} />
      <WhatsAppFloat />
    </SettingsProvider>
  );
}
