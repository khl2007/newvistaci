
'use client'

import "@measured/puck/puck.css";
import { Puck } from "@measured/puck"
import type { Data } from "@measured/puck"
import { config } from "../../../puck.config"
import { useEffect, useTransition, useActionState, useState, useMemo } from "react";
import { savePage } from "../../actions";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import type { Page } from "@/lib/db/schema";
import type { Locale } from "@/i18n.config";
import { Loader2 } from "lucide-react";

interface PuckEditorProps {
    page: Page | null | undefined;
    lang: Locale;
}

const defaultInitialData: Data = {
  root: { props: { title: "", linkPlacement: "none" } },
  content: [],
};

export function PuckEditor({ page, lang }: PuckEditorProps) {
    const [state, formAction] = useActionState(savePage, null);
    const { toast } = useToast();
    const router = useRouter();
    const [isSaving, startTransition] = useTransition();
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
    }, []);

    useEffect(() => {
        if (state?.error) {
            toast({
                title: 'Error saving page',
                description: state.error,
                variant: 'destructive',
            });
        } else if (state?.success) {
            toast({
                title: 'Page Saved',
                description: 'Your changes have been saved successfully.',
            });
            router.push(`/${lang}/admin/cms/pages`);
            router.refresh();
        }
    }, [state, toast, router, lang]);
    
    const onPublish = (data: Data) => {
      startTransition(() => {
        const formData = new FormData();
        formData.append('pageId', page?.id || '');
        formData.append('content', JSON.stringify(data));
        
        const title = data.root?.props?.title || 'Untitled Page';
        const linkPlacement = data.root?.props?.linkPlacement || 'none';
        const Language = data.root?.props?.Language || 'en';
        formData.append('title', title);
        formData.append('language', Language); // Always use the language from the URL context
        formData.append('linkPlacement', linkPlacement);
        
        formAction(formData);
      });
    }
    
    const initialData = useMemo(() => {
        if (page) {
            // Editing an existing page
            const contentData = (page.content as Data | null) || { content: [], root: {} };
            const rootProps = {
                title: page.title,
                linkPlacement: page.linkPlacement,
            };
            return {
                ...contentData,
                root: {
                    ...contentData.root,
                    props: {
                        ...(contentData.root?.props || {}),
                        ...rootProps,
                    },
                },
            };
        }
        // Creating a new page, use the default structure
        return defaultInitialData;
    }, [page]);


    if (!hasMounted) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="animate-spin" size={32} />
            </div>
        );
    }

    return (
        <div className="flex-grow">
            <Puck
                config={config}
                data={initialData}
                onPublish={onPublish}
                key={page?.id || 'new'}
            />
        </div>
    )
}
