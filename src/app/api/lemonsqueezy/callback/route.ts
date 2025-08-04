
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { settingsTable } from '@/lib/db/schema';
import { confirmBookingInDb } from '@/app/[lang]/payment/[bookingId]/actions';
import crypto from 'crypto';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-signature');
    
    const secretSetting = await db.query.settingsTable.findFirst({
        where: eq(settingsTable.key, 'payment_lemonsqueezy_webhook_secret'),
    });
    const secret = secretSetting?.value;

    if (!secret) {
      console.error('[LemonSqueezy Webhook] Webhook secret is not configured.');
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
    }
    if (!signature) {
      return NextResponse.json({ error: 'No signature provided' }, { status: 400 });
    }

    // Verify the webhook signature
    const hmac = crypto.createHmac('sha256', secret);
    const digest = Buffer.from(hmac.update(rawBody).digest('hex'), 'utf8');
    const signatureBuffer = Buffer.from(signature, 'utf8');

    if (!crypto.timingSafeEqual(digest, signatureBuffer)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const data = JSON.parse(rawBody);

    // Check if it's a paid order
    if (data.meta.event_name === 'order_created') {
      const order = data.data;
      const customData = order.attributes.first_order_item.meta.custom_data;
      const bookingId = customData?.booking_id;
      const lang = customData?.lang || 'en';

      if (!bookingId) {
        console.warn('[LemonSqueezy Webhook] Received order without a booking_id.');
        return NextResponse.json({ message: 'No booking ID found' });
      }

      console.log(`[LemonSqueezy Webhook] Payment successful for booking ${bookingId}. Confirming...`);
      await confirmBookingInDb(bookingId, lang, {
          gateway: 'lemonsqueezy',
          transactionId: order.id.toString(),
          paymentMethodDetails: {
              order_number: order.attributes.order_number,
              customer_id: order.attributes.customer_id,
          }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[LemonSqueezy Webhook] Error processing webhook:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
