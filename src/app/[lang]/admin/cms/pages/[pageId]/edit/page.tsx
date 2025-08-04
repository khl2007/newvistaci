
import { notFound } from "next/navigation";
import { getPageById } from "../../actions";
import { PuckEditor } from "./puck-editor";
import type { PageProps } from "@/types";
import type { Locale } from "@/i18n.config";

type EditPageParams = {
  pageId: string;
  lang : Locale;
};

export default async function EditPage({ params: paramsPromise }: {params: Promise<EditPageParams>}) {
    const { lang, pageId } = await paramsPromise;
    // For "new" pages, we won't have a pageId, so we pass null
    const page = pageId === 'new' ? null : await getPageById(pageId);

    if (pageId !== 'new' && !page) {
        notFound();
    }

    return <PuckEditor page={page} lang={lang} />;
}
