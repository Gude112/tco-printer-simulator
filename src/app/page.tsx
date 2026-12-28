import catalogJson from "@/data/printers.json";
import { getServerRuntimeConfig } from "@/config/runtime";
import { TcoSimulatorApp } from "@/components/TcoSimulatorApp";
import type { PrinterCatalog } from "@/types/product";

export const dynamic = "force-dynamic";

const catalog = catalogJson as PrinterCatalog;

export default function HomePage() {
  const runtimeConfig = getServerRuntimeConfig();

  return (
    <TcoSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
    />
  );
}
