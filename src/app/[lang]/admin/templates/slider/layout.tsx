
import type { ReactNode } from 'react';
import type { Locale } from "@/i18n.config";

type PageParams = {
  lang: Locale;
  slug: string;
};

export default function SliderAdminLayout({
  children,
  params,
}: { children: ReactNode , params: Promise<PageParams>}) {
  return <>{children}</>;
}
