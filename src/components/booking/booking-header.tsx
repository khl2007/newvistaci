
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { BookingTimer } from '@/components/booking/booking-timer';
import type { Locale } from '@/i18n.config';
import Image from 'next/image';

interface BookingHeaderProps {
    dictionary: any;
    lang: Locale;
    movieId: string;
    isReserving?: boolean;
    siteName: string;
    logoUrl: string;
}

// Helper to get initials from a name string
const getInitials = (name: string = '') => {
    const words = name.split(' ').filter(Boolean);
    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }
    return words.slice(0, 2).map(word => word[0]).join('').toUpperCase();
};


export function BookingHeader({ dictionary, lang, movieId, isReserving = false, siteName, logoUrl }: BookingHeaderProps) {
    const siteInitials = getInitials(siteName);
    const firstInitial = siteInitials.length > 0 ? siteInitials[0] : '';
    const secondInitial = siteInitials.length > 1 ? siteInitials.substring(1) : '';

    return (
        <header className="py-4 px-4 sm:px-6 lg:px-8 bg-card sticky top-0 z-50 border-b border-primary/20">
            <div className="container mx-auto flex items-center justify-between">
                 <Link href={`/${lang}`} className="flex items-center gap-2">
                    {logoUrl ? (
                        <Image src={logoUrl} alt={siteName || 'Site Logo'} width={40} height={40} className="h-10 w-auto" />
                    ) : (
                        <h1 className="text-2xl font-bold tracking-tighter text-foreground">
                            <span className="text-primary text-3xl">{firstInitial}</span>{secondInitial}
                        </h1>
                    )}
                </Link>
                <div className="flex items-center gap-4">
                    <BookingTimer dictionary={dictionary} lang={lang} movieId={movieId} />
                    <Link href={`/${lang}/movies/${movieId}`} passHref>
                        <Button variant="ghost" size="icon" disabled={isReserving}>
                            <X />
                        </Button>
                    </Link>
                </div>
            </div>
        </header>
    );
}
