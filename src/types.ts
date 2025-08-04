import type { Locale } from "./i18n.config";

export type PageProps<
  T extends Record<string, string> = {},
  K extends Record<string, string | string[] | undefined> = {}
> = {
  params: Promise<{ lang: Locale } & T>;
  searchParams: Promise<K>;
};
