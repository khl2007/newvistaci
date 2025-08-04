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
import { getBookings, exportBookings } from './actions';
import { Badge } from '@/components/ui/badge';
import type { Locale } from '@/i18n.config';
import { AdminToolbar } from '../_components/admin-toolbar';
import { Pagination } from '../_components/pagination';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { jsonToCsv, downloadCsv } from '@/lib/csv';
import { useToast } from '@/hooks/use-toast';

type BookingsPageSearchParams = {
  q?: string;
  status?: string;
  from?: string;
  to?: string;
  page?: string;
  limit?: string;
};

type Booking = Awaited<ReturnType<typeof getBookings>>['bookings'][0];

export function BookingsPageClient({ lang, searchParams: resolvedSearchParams }: { lang: Locale, searchParams: BookingsPageSearchParams }) {
  const searchParams = useSearchParams(); // This hook gives the most up-to-date params
  const { toast } = useToast();
  
  const [result, setResult] = useState<{ bookings: Booking[], pageCount: number }>({ bookings: [], pageCount: 0 });
  
  useEffect(() => {
    const query = searchParams.get('q') || undefined;
    const status = searchParams.get('status') || 'all';
    const from = searchParams.get('from') || undefined;
    const to = searchParams.get('to') || undefined;
    const page = Number(searchParams.get('page') || '1');
    const limit = Number(searchParams.get('limit') || '10');
    
    getBookings({ lang, query, status, from, to, page, limit }).then(setResult);
  }, [searchParams, lang]);
  
  const handleExport = async () => {
    try {
        const data = await exportBookings(lang);
        const csv = jsonToCsv(data);
        downloadCsv(csv, `bookings-export-${new Date().toISOString()}.csv`);
        toast({ title: 'Export Successful', description: 'Your bookings data has been downloaded.' });
    } catch (error) {
        console.error('Export failed:', error);
        toast({ title: 'Export Failed', description: 'Could not export bookings data.', variant: 'destructive' });
    }
  };

  const filterOptions = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Bookings</CardTitle>
        <CardDescription>A list of all bookings made by users and guests.</CardDescription>
      </CardHeader>
      <CardContent>
        <AdminToolbar
          searchPlaceholder="Search by customer or movie..."
          filterName="status"
          filterOptions={filterOptions}
          showDateFilter={true}
          onExport={handleExport}
        />
        <div className="border rounded-md">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Movie</TableHead>
                <TableHead>Showtime</TableHead>
                <TableHead>Seats</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {result.bookings.map((booking) => {
                const movieTitle = booking.movie?.title?.[lang] || booking.movie?.title?.['en'] || 'N/A';
                return (
                <TableRow key={booking.id}>
                    <TableCell className="font-medium">
                        {booking.user?.name || booking.guestName}
                        <span className="block text-xs text-muted-foreground">
                            {booking.user?.email || booking.guestEmail}
                        </span>
                    </TableCell>
                    <TableCell>{movieTitle}</TableCell>
                    <TableCell>
                        {booking.showtime ? new Date(booking.showtime.date).toLocaleDateString(lang) : 'N/A'}
                        <span className="block text-xs text-muted-foreground">
                            {booking.showtime?.time}
                        </span>
                    </TableCell>
                    <TableCell>{Array.isArray(booking.seats) ? booking.seats.join(', ') : ''}</TableCell>
                    <TableCell>{booking.totalPrice.toFixed(2)}</TableCell>
                    <TableCell>
                    <Badge 
                        variant={booking.status === 'confirmed' ? 'default' : (booking.status === 'cancelled' ? 'destructive' : 'secondary')}
                        className="capitalize"
                    >
                        {booking.status}
                    </Badge>
                    </TableCell>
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