
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { getDictionary } from '@/lib/get-dictionary';
import { Render } from '@measured/puck/rsc';
import { config } from '@/app/[lang]/admin/cms/puck.config';
import type { Data } from '@measured/puck';
import { getPageData } from './actions';
import type { Locale } from '@/i18n.config';
import type { PageProps } from '@/types';
import { getFooterData, getHeaderData } from '../actions';

type DynamicPageParams = {
    slug: string,
    lang:Locale
};

export default async function DynamicPage({ params: paramsPromise }: {params: Promise<DynamicPageParams>}) {
    const { lang, slug } =await paramsPromise;
    const [dictionary, page, headerData, footerData] = await Promise.all([
        getDictionary(lang),
        getPageData(slug, lang),
        getHeaderData(lang),
        getFooterData(lang)
    ]);

    if (!page || !page.isPublished) {
        notFound();
    }
    
    const content = page.content as Data | undefined;
    
    return (
         <div className="flex flex-col min-h-screen">
            <Header lang={lang} dictionary={dictionary.header} headerData={headerData} />
            <main className="flex-1 container mx-auto px-4 py-8">
                {content ? (
                    <Render config={config} data={content} />
                ) : (
                    <>
                        <h1 className="text-4xl font-bold mb-4">{page.title}</h1>
                        <div className="prose dark:prose-invert max-w-none">
                            <p>This is a dynamically generated page. Content would be rendered here.</p>
                        </div>
                    </>
                )}
            </main>
            <Footer dictionary={dictionary.footer} lang={lang} footerData={footerData} />
        </div>
    );
}
