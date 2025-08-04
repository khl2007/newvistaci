
'use client';

import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Ticket, CalendarClock, Mail, Phone, Edit, Loader2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { Locale } from '@/i18n.config';
import type { Movie, Showtime, Booking } from '@/lib/db/schema';
import { useEffect, useState, useTransition } from 'react';
import { getProfileData, logout } from './actions';

type EnrichedBooking = Booking & {
    movie: Movie | null;
    showtime: Showtime | null;
};

function BookingCard({ booking, lang, dictionary }: { booking: EnrichedBooking, lang: Locale, dictionary: any }) {
    if (!booking.movie || !booking.showtime) {
        return null;
    }
    const movieTitle = booking.movie.title?.[lang] || booking.movie.title?.['en'] || 'N/A';
    
    return (
        <Card className="overflow-hidden">
            <CardContent className="p-0 flex">
                <div className="w-1/4 relative">
                    <Image src={booking.movie.posterUrl!} alt={movieTitle} fill className="object-cover" data-ai-hint={booking.movie.dataAiHint || ''} />
                </div>
                <div className="flex-1 p-4 flex flex-col justify-between">
                    <div>
                        <h3 className="font-bold text-lg">{movieTitle}</h3>
                        <p className="text-sm text-muted-foreground">{new Date(booking.showtime.date).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} - {booking.showtime.time}</p>
                        <p className="text-sm text-muted-foreground">{dictionary.cinemaLocation} - {dictionary.screen} 8</p>
                        <p className="text-sm text-muted-foreground">{dictionary.seats}: {Array.isArray(booking.seats) ? booking.seats.join(', ') : ''}</p>
                    </div>
                    <div className="flex justify-end mt-4">
                        <Link href={`/${lang}/confirmation/${booking.id}`}>
                            <Button>{dictionary.viewTicket}</Button>
                        </Link>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export function ProfileClientPage({ lang, dictionary }: { lang: Locale, dictionary: any }) {
  const { data: session, status } = useSession();
  const [isPending, startTransition] = useTransition();
  const [bookings, setBookings] = useState<{ upcomingBookings: EnrichedBooking[], pastBookings: EnrichedBooking[] }>({ upcomingBookings: [], pastBookings: [] });

  useEffect(() => {
    async function loadData() {
      if (session?.user?.id) {
          const userBookings = await getProfileData(session.user.id);
          setBookings(userBookings as any);
      }
    }
    loadData();
  }, [session]);

  const handleLogout = () => {
    startTransition(() => {
        logout(lang);
    });
  };

  if (status === 'loading' || !dictionary) {
    return (
        <main className="flex-1 flex items-center justify-center">
            <Loader2 className="animate-spin" size={32} />
        </main>
    );
  }
  
  // Don't redirect here - let the server-side handle it
  if (status === 'unauthenticated') {
    return (
        <main className="flex-1 flex items-center justify-center">
            <Loader2 className="animate-spin" size={32} />
        </main>
    );
  }

  const user = session?.user;
  const t = dictionary.profile;

  return (
    <main className="flex-1 container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-1/3 lg:w-1/4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{t.title}</CardTitle>
               <Link href={`/${lang}/profile/edit`} passHref>
                    <Button variant="ghost" size="icon">
                        <Edit className="w-4 h-4" />
                    </Button>
               </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <span>{user?.name}</span>
              </div>
               <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-muted-foreground" />
                  <span>{user?.email}</span>
              </div>
              {(user as any)?.phone && (
                  <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-muted-foreground" />
                      <span>{(user as any).phone}</span>
                  </div>
              )}
              <div className="w-full pt-4">
                <Button onClick={handleLogout} variant="outline" className="w-full" disabled={isPending}>
                  {isPending ? <Loader2 className="animate-spin" /> : t.logout}
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>
        <div className="flex-1">
          <Tabs defaultValue="upcoming" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="upcoming">
                  <CalendarClock className="w-4 h-4 ml-2" />
                  {t.upcomingBookings}
              </TabsTrigger>
              <TabsTrigger value="history">
                  <Ticket className="w-4 h-4 ml-2" />
                  {t.bookingHistory}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="upcoming">
              <Card>
                <CardHeader>
                  <CardTitle>{t.upcomingBookings}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                   {bookings.upcomingBookings.length > 0 ? (
                       bookings.upcomingBookings.map(booking => <BookingCard key={booking.id} booking={booking} lang={lang} dictionary={t.bookingCard} />)
                   ) : (
                      <div className="text-center text-muted-foreground py-12">
                          <p>{t.noUpcomingBookings}</p>
                      </div>
                   )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="history">
              <Card>
                <CardHeader>
                  <CardTitle>{t.bookingHistory}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {bookings.pastBookings.length > 0 ? (
                      bookings.pastBookings.map(booking => <BookingCard key={booking.id} booking={booking} lang={lang} dictionary={t.bookingCard} />)
                  ) : (
                      <div className="text-center text-muted-foreground py-12">
                          <p>{t.noPastBookings}</p>
                      </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </main>
  );
}
