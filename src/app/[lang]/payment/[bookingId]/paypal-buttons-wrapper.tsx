
'use client';

import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import type { Locale } from "@/i18n.config";
import type { Booking } from "@/lib/db/schema";
import { createPayPalOrder, capturePayPalOrder } from "./actions";

interface PayPalButtonsWrapperProps {
    lang: Locale;
    booking: Booking;
    dictionary: any;
    paypalClientId: string;
}

export function PayPalButtonsWrapper({ lang, booking, dictionary, paypalClientId }: PayPalButtonsWrapperProps) {
    const { toast } = useToast();
    const router = useRouter();

    const createOrder = async () => {
        const { orderID, error } = await createPayPalOrder(booking.id);
        if (error || !orderID) {
            toast({ title: "PayPal Error", description: error || "Could not create PayPal order.", variant: "destructive" });
            return '';
        }
        return orderID;
    };

    const onApprove = async (data: any) => {
        toast({ title: "Processing Payment...", description: "Please wait while we confirm your payment." });
        const { error } = await capturePayPalOrder(data.orderID, booking.id, lang);

        if (error) {
            toast({ title: "Payment Error", description: error, variant: "destructive" });
        } else {
            toast({ title: "Payment Successful!", description: "Your booking is confirmed." });
            router.push(`/${lang}/confirmation/${booking.id}`);
            router.refresh();
        }
    };
    
    const onError = (err: any) => {
         toast({ title: "PayPal Error", description: "An error occurred during the transaction. Please try again.", variant: "destructive" });
         console.error("PayPal onError:", err);
    };

    return (
        <PayPalScriptProvider options={{ clientId: paypalClientId }}>
            <PayPalButtons 
                style={{ layout: "vertical", color: "blue", shape: "rect", label: "paypal" }}
                createOrder={createOrder}
                onApprove={onApprove}
                onError={onError}
            />
        </PayPalScriptProvider>
    );
}
