
import { redirect } from "next/navigation";
import type { PageProps } from "@/types";
import type { Locale } from "@/i18n.config";

export default async function CmsRedirectPage({ params: paramsPromise }: PageProps) {
    const { lang } = await paramsPromise;
    redirect(`/${lang}/admin/cms/settings`);
}
