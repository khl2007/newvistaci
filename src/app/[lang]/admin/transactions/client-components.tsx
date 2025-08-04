'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { getTransactions, exportTransactions } from './actions';
import { Badge } from '@/components/ui/badge';
import type { Locale } from '@/i18n.config';
import { AdminToolbar } from '../_components/admin-toolbar';
import { Pagination } from '../_components/pagination';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { jsonToCsv, downloadCsv } from '@/lib/csv';
import { useToast } from '@/hooks/use-toast';

type Transaction = Awaited<ReturnType<typeof getTransactions>>['transactions'][0];
type TransactionsPageSearchParams = {
    q?: string;
    gateway?: string;
    status?: string;
    page?: string;
    limit?: string;
};

export function TransactionsPageClient({ lang, searchParams: resolvedSearchParams }: { lang: Locale, searchParams: TransactionsPageSearchParams }) {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [result, setResult] = useState<{ transactions: Transaction[], pageCount: number }>({ transactions: [], pageCount: 0 });
  
  useEffect(() => {
    const query = searchParams.get('q') || undefined;
    const gateway = searchParams.get('gateway') || 'all';
    const status = searchParams.get('status') || 'all';
    const page = Number(searchParams.get('page') || '1');
    const limit = Number(searchParams.get('limit') || '10');
    
    getTransactions({ lang, query, gateway, status, page, limit }).then(setResult);
  }, [searchParams, lang]);

  const handleExport = async () => {
      try {
          const data = await exportTransactions();
          const csv = jsonToCsv(data);
          downloadCsv(csv, `transactions-export-${new Date().toISOString()}.csv`);
          toast({ title: 'Export Successful', description: 'Your transactions data has been downloaded.' });
      } catch (error) {
          console.error('Export failed:', error);
          toast({ title: 'Export Failed', description: 'Could not export transactions data.', variant: 'destructive' });
      }
  };
  
  const gatewayFilterOptions = [
    { label: 'All Gateways', value: 'all' },
    { label: 'Pay at Counter', value: 'pay_at_counter' },
    { label: 'PayPal', value: 'paypal' },
    { label: 'Stripe', value: 'stripe' },
    { label: 'PayTabs', value: 'paytabs' },
    { label: 'Lemon Squeezy', value: 'lemonsqueezy' },
  ];
  
   const statusFilterOptions = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Completed', value: 'completed' },
    { label: 'Pending', value: 'pending' },
    { label: 'Failed', value: 'failed' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transactions</CardTitle>
        <CardDescription>A log of all payment transactions.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
                <AdminToolbar
                  searchPlaceholder="Search by email, booking ID..."
                  filterName="status"
                  filterOptions={statusFilterOptions}
                  onExport={handleExport}
                />
            </div>
             <div className="flex-1">
                <AdminToolbar
                  filterName="gateway"
                  filterOptions={gatewayFilterOptions}
                />
            </div>
        </div>
        <div className="border rounded-md mt-4">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Gateway</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Card</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {result.transactions.map((tx) => {
                const customer = tx.booking?.user || {name: tx.booking?.guestName, email: tx.booking?.guestEmail};
                return (
                <TableRow key={tx.id}>
                    <TableCell className="font-medium">
                        {customer.name}
                        <span className="block text-xs text-muted-foreground">
                            {customer.email}
                        </span>
                         <span className="block text-xs text-muted-foreground font-mono pt-1">
                            {tx.bookingId}
                        </span>
                    </TableCell>
                    <TableCell className="capitalize">{tx.gateway?.replace('_', ' ')}</TableCell>
                    <TableCell>{tx.amount.toFixed(2)} {tx.currency}</TableCell>
                    <TableCell>
                        {tx.cardBrand && tx.cardLast4 ? `${tx.cardBrand} **** ${tx.cardLast4}` : 'N/A'}
                    </TableCell>
                    <TableCell>
                    <Badge 
                        variant={tx.status === 'completed' ? 'default' : (tx.status === 'failed' ? 'destructive' : 'secondary')}
                        className="capitalize"
                    >
                        {tx.status}
                    </Badge>
                    </TableCell>
                    <TableCell>{new Date(tx.createdAt).toLocaleString(lang)}</TableCell>
                </TableRow>
                )})}
            </TableBody>
            </Table>
        </div>
      </CardContent>
      <CardFooter>
        <Pagination pageCount={result.pageCount} />
      </CardFooter>
    </Card>
  );
} 