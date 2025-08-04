
import { getDictionary } from '@/lib/get-dictionary';
import type { Locale } from '@/i18n.config';
import { MailCheck } from 'lucide-react';
import type { PageProps } from '@/types';

export default async function VerifyRequestPage({ params: paramsPromise }: PageProps) {
    const { lang } = await paramsPromise;
    const dictionary = await getDictionary(lang);
    
    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
            <div className="w-full max-w-md text-center">
                <MailCheck className="mx-auto h-16 w-16 text-primary" />
                <h1 className="text-3xl font-bold mt-6">Check your email</h1>
                <p className="mt-4 text-muted-foreground">
                    We've sent a sign-in link to your email address. Please check your inbox (and spam folder) to continue.
                </p>
            </div>
        </div>
    );
}
