
'use server';

import { db } from '@/lib/db';
import { paymentTransactionTable, bookingTable, userTable, type PaymentTransaction } from '@/lib/db/schema';
import { desc, like, eq, and, or, sql } from 'drizzle-orm';
import type { Locale } from '@/i18n.config';

const ITEMS_PER_PAGE = 10;

interface GetTransactionsParams {
  lang: Locale;
  query?: string;
  gateway?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export async function getTransactions({ 
    lang, 
    query, 
    gateway,
    status,
    page = 1,
    limit = ITEMS_PER_PAGE
}: GetTransactionsParams) {
  const conditions = [];

  if (gateway && gateway !== 'all') {
    conditions.push(eq(paymentTransactionTable.gateway, gateway));
  }
  
  if (status && status !== 'all') {
    conditions.push(eq(paymentTransactionTable.status, status as PaymentTransaction['status']));
  }

  if (query) {
    const queryLike = `%${query}%`;
    conditions.push(
      or(
        like(bookingTable.guestEmail, queryLike),
        like(userTable.email, queryLike),
        like(paymentTransactionTable.bookingId, queryLike),
        like(paymentTransactionTable.transactionId, queryLike)
      )
    );
  }

  const offset = (page - 1) * limit;

  const [transactions, totalCountResult] = await Promise.all([
      db.select()
        .from(paymentTransactionTable)
        .leftJoin(bookingTable, eq(paymentTransactionTable.bookingId, bookingTable.id))
        .leftJoin(userTable, eq(bookingTable.userId, userTable.id))
        .where(and(...conditions))
        .orderBy(desc(paymentTransactionTable.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` })
        .from(paymentTransactionTable)
        .leftJoin(bookingTable, eq(paymentTransactionTable.bookingId, bookingTable.id))
        .leftJoin(userTable, eq(bookingTable.userId, userTable.id))
        .where(and(...conditions))
  ]);

  const totalCount = totalCountResult[0]?.count || 0;
  const pageCount = Math.ceil(totalCount / limit);

  const structuredTransactions = transactions.map(t => ({
    ...t.payment_transaction,
    createdAt: t.payment_transaction.createdAt.toISOString(),
    booking: t.booking ? {
        ...t.booking,
        showtimeDate: t.booking.showtimeDate.toISOString(),
        bookingTime: t.booking.bookingTime.toISOString(),
        user: t.user // Attach user to booking
    } : null,
  }));

  return { transactions: structuredTransactions, pageCount };
}

export async function exportTransactions() {
    const transactions = await db.query.paymentTransactionTable.findMany({
        orderBy: [desc(paymentTransactionTable.createdAt)],
        with: {
            booking: {
                with: {
                    user: {
                        columns: {
                            name: true,
                            email: true,
                        }
                    }
                }
            }
        }
    });

    return transactions.map(tx => ({
        ID: tx.id,
        BookingID: tx.bookingId,
        Customer: tx.booking?.user?.name || tx.booking?.guestName,
        Email: tx.booking?.user?.email || tx.booking?.guestEmail,
        Gateway: tx.gateway,
        TransactionID: tx.transactionId,
        Amount: tx.amount,
        Currency: tx.currency,
        Status: tx.status,
        Card: tx.cardBrand ? `${tx.cardBrand} **** ${tx.cardLast4}` : '',
        Date: tx.createdAt.toISOString(),
    }));
}
