import type { PageProps } from "@/types";
import { getDictionary } from "@/lib/get-dictionary";
import { HomeClientPage } from "./home-client-page";
import { getHeaderData, getFooterData } from "./actions";
import type { Locale } from "@/i18n.config";

export default async function Home({ params: paramsPromise }: PageProps) {
  const { lang } = await paramsPromise;
  
  // Fetch all necessary data at the top-level Server Component
  const dictionary = await getDictionary(lang);
  const headerData = await getHeaderData(lang);
  const footerData = await getFooterData(lang);

  return <HomeClientPage lang={lang} dictionary={dictionary} headerData={headerData} footerData={footerData} />;
}
