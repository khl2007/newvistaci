
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { bookingTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { confirmBookingInDb } from '@/app/[lang]/payment/[bookingId]/actions'; // Reusing the confirmation logic

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    console.log('[PayTabs Callback] Received data:', data);

    const { tran_ref: transactionId, cart_id: bookingId, payment_result, payment_info } = data;

    // In a real app, you would verify a signature from PayTabs here to ensure the request is legitimate.

    if (payment_result && payment_result.response_status === 'A') {
      console.log(`[PayTabs Callback] Payment approved for booking ${bookingId}.`);
      
      // We need a language for the confirmation email. We'll default to 'en' for this server-to-server callback.
      const lang = 'en'; 
      await confirmBookingInDb(bookingId, lang, {
          gateway: 'paytabs',
          transactionId: transactionId,
          cardBrand: payment_info.card_scheme,
          cardLast4: payment_info.payment_description.slice(-4),
          paymentMethodDetails: {
              response_message: payment_result.response_message
          }
      });
      
      return NextResponse.json({ success: true, message: 'Booking confirmed.' });
    } else {
      console.warn(`[PayTabs Callback] Payment not approved for booking ${bookingId}. Status: ${payment_result?.response_status}`);
       await db.update(bookingTable).set({ status: 'cancelled' }).where(eq(bookingTable.id, bookingId));
      return NextResponse.json({ success: false, message: 'Payment not successful.' }, { status: 400 });
    }
  } catch (error) {
    console.error('[PayTabs Callback] Error processing callback:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
