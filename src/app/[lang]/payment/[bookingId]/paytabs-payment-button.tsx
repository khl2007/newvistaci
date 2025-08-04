
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createPayTabsPaymentPage } from './actions';
import type { Locale } from '@/i18n.config';

interface PayTabsPaymentButtonProps {
    bookingId: string;
    lang: Locale;
}

export function PayTabsPaymentButton({ bookingId, lang }: PayTabsPaymentButtonProps) {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const { toast } = useToast();

    const handlePayTabsPayment = () => {
        startTransition(async () => {
            const result = await createPayTabsPaymentPage(bookingId, lang);
            if (result.redirectUrl) {
                router.push(result.redirectUrl);
            } else {
                toast({
                    title: 'Payment Error',
                    description: result.error || 'Could not initiate PayTabs payment.',
                    variant: 'destructive',
                });
            }
        });
    };

    return (
        <Button onClick={handlePayTabsPayment} disabled={isPending} className="w-full h-12 text-base" size="lg">
            {isPending ? <Loader2 className="animate-spin" /> : 'Pay with PayTabs'}
        </Button>
    );
}
