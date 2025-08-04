
import { getDictionary } from "@/lib/get-dictionary";
import React from "react";
import type { ReactNode } from 'react';
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import type { Locale } from "@/i18n.config";
import { getHeaderData, getFooterData } from "../../actions";


type PageParams = {
  lang: Locale;
  slug: string;
};

export default async function ConfirmationLayout({
  children,
  params,
}: { children: ReactNode , params: Promise<PageParams>}) {
  const {lang } = await params;
  const dictionary = await getDictionary(lang);
  const headerData = await getHeaderData(lang);
  const footerData = await getFooterData(lang);
  
  return (
    <div className="flex flex-col min-h-screen bg-muted/20">
      <Header lang={lang} dictionary={dictionary.header} headerData={headerData} />
      <main className="flex-1">
        {children}
      </main>
      <Footer dictionary={dictionary.footer} lang={lang} footerData={footerData} />
    </div>
  );
}
