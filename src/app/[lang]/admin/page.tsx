
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Users, CreditCard, Activity, DollarSign } from 'lucide-react';
import type { PageProps } from '@/types';
import type { Locale } from '@/i18n.config';
import { getDashboardStats } from './actions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

type DynamicPageParams = {
  slug: string,
  lang:Locale
};

export default async function AdminDashboardPage({ params: paramsPromise }: {params: Promise<DynamicPageParams>}) {
  const { lang } = await paramsPromise;
  const stats = await getDashboardStats(lang);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en-US', {
      style: 'currency',
      currency: stats.currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return new Intl.NumberFormat(lang, {
        style: 'percent',
        minimumFractionDigits: 1,
        signDisplay: 'exceptZero'
    }).format(value / 100);
  }

  return (
    <div className="flex flex-col gap-4">
       <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
              <p className="text-xs text-muted-foreground">All-time revenue from confirmed bookings</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{stats.totalBookings.toLocaleString(lang)}</div>
              <p className="text-xs text-muted-foreground">All-time confirmed bookings</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{stats.totalUsers.toLocaleString(lang)}</div>
              <p className="text-xs text-muted-foreground">Total registered users</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bookings Today</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{stats.todayBookings.toLocaleString(lang)}</div>
              <p className="text-xs text-muted-foreground">
                <span className={stats.bookingChange >= 0 ? 'text-green-500' : 'text-red-500'}>
                    {formatPercentage(stats.bookingChange)}
                </span>
                {' '}from yesterday
              </p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>
                  A list of the most recent confirmed bookings.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Movie</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.recentBookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell>
                          <div className="font-medium">{booking.guestName || booking.user?.name}</div>
                          <div className="text-sm text-muted-foreground hidden md:inline">
                            {booking.guestEmail || booking.user?.email}
                          </div>
                        </TableCell>
                        <TableCell>{booking.movie?.title?.[lang] || booking.movie?.title?.['en']}</TableCell>
                        <TableCell className="text-right">{formatCurrency(booking.totalPrice)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Top Movies</CardTitle>
                <CardDescription>
                  Your best-performing movies by revenue.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 {stats.topMovies.map((movie, index) => (
                    <div key={movie.movieId} className="flex items-center">
                        <span className="font-bold text-lg w-6">{index + 1}.</span>
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={movie.posterUrl || 'https://placehold.co/40x40.png'} alt="Avatar" />
                            <AvatarFallback>{movie.title?.[lang]?.[0] || movie.title?.['en']?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="ml-4 space-y-1">
                            <p className="text-sm font-medium leading-none">{movie.title?.[lang] || movie.title?.['en']}</p>
                            <p className="text-sm text-muted-foreground">{movie.bookingsCount} bookings</p>
                        </div>
                        <div className="ml-auto font-medium">{formatCurrency(movie.totalRevenue)}</div>
                    </div>
                 ))}
              </CardContent>
            </Card>
        </div>
    </div>
  );
}
