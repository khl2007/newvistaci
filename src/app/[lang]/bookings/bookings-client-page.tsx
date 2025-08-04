'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Ticket, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Film,
  Download,
  Share2,
  Eye,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import type { Locale } from '@/i18n.config';
import { getDictionaryText } from '@/lib/dictionary-utils';
import { useToast } from '@/hooks/use-toast';
import type { Booking, Movie, Showtime } from '@/lib/db/schema';

interface BookingsClientPageProps {
  lang: Locale;
  dictionary: any;
}

interface EnrichedBooking extends Booking {
  movie: Movie | null;
  // Removed showtime relation since we now store showtime data directly in booking
  // showtime: Showtime | null;
}

export function BookingsClientPage({ lang, dictionary }: BookingsClientPageProps) {
  const { data: session, status } = useSession();
  const [bookings, setBookings] = useState<EnrichedBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch real booking data
  useEffect(() => {
    async function fetchBookings() {
      if (!session?.user?.id) return;
      
      try {
        const response = await fetch('/api/bookings');
        if (response.ok) {
          const data = await response.json();
          setBookings(data);
        } else {
          console.error('Failed to fetch bookings');
        }
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchBookings();
  }, [session?.user?.id]);

  const upcomingBookings = bookings.filter(b => new Date(b.showtimeDate) >= new Date());
  const pastBookings = bookings.filter(b => new Date(b.showtimeDate) < new Date());

  const getStatusBadge = (booking: EnrichedBooking) => {
    const now = new Date();
    const showDate = new Date(booking.showtimeDate);
    
    if (showDate >= now) {
      return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Upcoming</Badge>;
    } else {
      return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">Completed</Badge>;
    }
  };

  const formatDate = (dateInput: string | number | Date) => {
    const date = new Date(dateInput);
    return date.toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleViewBooking = (booking: EnrichedBooking) => {
    // Navigate to detailed booking view
    window.location.href = `/${lang}/booking/${booking.id}`;
  };

  const handleDownloadTicket = async (booking: EnrichedBooking) => {
    setDownloadingId(booking.id);
    
    try {
      // Simulate download process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real app, this would generate and download a PDF ticket
      const movieTitle = booking.movie?.title?.[lang] || booking.movie?.title?.['en'] || 'N/A';
      
      const ticketData = {
        movieTitle,
        cinemaId: booking.cinemaId,
        date: booking.showtimeDate,
        time: booking.showtimeTime,
        seats: booking.seats,
        bookingCode: booking.id,
        totalAmount: booking.totalPrice,
        customerName: booking.guestName
      };

      // Create a simple text file for demo (replace with PDF generation)
      const blob = new Blob([
        `GRAND CINEMAS - MOVIE TICKET\n\n` +
        `Movie: ${ticketData.movieTitle}\n` +
        `Cinema: ${ticketData.cinemaId}\n` +
        `Date: ${formatDate(ticketData.date || '')}\n` +
        `Time: ${ticketData.time || ''}\n` +
        `Seats: ${Array.isArray(ticketData.seats) ? ticketData.seats.join(', ') : ticketData.seats}\n` +
        `Booking Code: ${ticketData.bookingCode}\n` +
        `Total: $${ticketData.totalAmount}\n\n` +
        `Please arrive 15 minutes before the show time.\n` +
        `Enjoy your movie!`
      ], { type: 'text/plain' });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ticket-${booking.id}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: getDictionaryText(dictionary.bookings?.downloadSuccessTitle, 'Ticket Downloaded'),
        description: getDictionaryText(dictionary.bookings?.downloadSuccessMessage, 'Your ticket has been downloaded successfully'),
        action: <CheckCircle className="w-4 h-4 text-green-600" />,
      });
    } catch (error) {
      toast({
        title: getDictionaryText(dictionary.bookings?.downloadErrorTitle, 'Download Failed'),
        description: getDictionaryText(dictionary.bookings?.downloadErrorMessage, 'Failed to download ticket. Please try again.'),
        variant: 'destructive',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleShareBooking = async (booking: EnrichedBooking) => {
    const movieTitle = booking.movie?.title?.[lang] || booking.movie?.title?.['en'] || 'N/A';
    
    const shareData = {
      title: `${movieTitle} - Grand Cinemas`,
      text: `I'm going to see ${movieTitle} at Grand Cinemas on ${formatDate(booking.showtimeDate)} at ${booking.showtimeTime}!`,
      url: `${window.location.origin}/${lang}/booking/${booking.id}`,
    };

    try {
      if (navigator.share) {
        // Use native sharing on mobile devices
        await navigator.share(shareData);
        toast({
          title: getDictionaryText(dictionary.bookings?.shareSuccessTitle, 'Shared Successfully'),
          description: getDictionaryText(dictionary.bookings?.shareSuccessMessage, 'Your booking has been shared'),
          action: <CheckCircle className="w-4 h-4 text-green-600" />,
        });
      } else {
        // Fallback for desktop - copy to clipboard
        const shareText = `${shareData.title}\n${shareData.text}\n${shareData.url}`;
        await navigator.clipboard.writeText(shareText);
        
        toast({
          title: getDictionaryText(dictionary.bookings?.shareSuccessTitle, 'Copied to Clipboard'),
          description: getDictionaryText(dictionary.bookings?.shareClipboardMessage, 'Booking details copied to clipboard'),
          action: <CheckCircle className="w-4 h-4 text-green-600" />,
        });
      }
    } catch (error) {
      toast({
        title: getDictionaryText(dictionary.bookings?.shareErrorTitle, 'Share Failed'),
        description: getDictionaryText(dictionary.bookings?.shareErrorMessage, 'Failed to share booking. Please try again.'),
        variant: 'destructive',
      });
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <Ticket className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">
            {getDictionaryText(dictionary.bookings?.signInTitle, 'Sign In Required')}
          </h2>
          <p className="text-muted-foreground mb-6">
            {getDictionaryText(dictionary.bookings?.signInMessage, 'Please sign in to view your bookings')}
          </p>
          <Button asChild>
            <a href={`/${lang}/login`}>
              {getDictionaryText(dictionary.bookings?.signInButton, 'Sign In')}
            </a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">
          {getDictionaryText(dictionary.bookings?.title, 'My Bookings')}
        </h1>
        <p className="text-muted-foreground">
          {getDictionaryText(dictionary.bookings?.subtitle, 'Manage your movie tickets and booking history')}
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8">
          <TabsTrigger value="upcoming" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {getDictionaryText(dictionary.bookings?.upcoming, 'Upcoming')}
            <Badge variant="secondary" className="ml-1">
              {upcomingBookings.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="past" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {getDictionaryText(dictionary.bookings?.past, 'Past')}
            <Badge variant="secondary" className="ml-1">
              {pastBookings.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          {upcomingBookings.length === 0 ? (
            <div className="text-center py-12">
              <Ticket className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                {getDictionaryText(dictionary.bookings?.noUpcomingTitle, 'No Upcoming Bookings')}
              </h3>
              <p className="text-muted-foreground mb-6">
                {getDictionaryText(dictionary.bookings?.noUpcomingMessage, 'You don\'t have any upcoming movie bookings')}
              </p>
              <Button asChild>
                <a href={`/${lang}`}>
                  {getDictionaryText(dictionary.bookings?.browseMovies, 'Browse Movies')}
                </a>
              </Button>
            </div>
          ) : (
            upcomingBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                lang={lang}
                dictionary={dictionary}
                formatDate={formatDate}
                getStatusBadge={getStatusBadge}
                onView={handleViewBooking}
                onDownload={handleDownloadTicket}
                onShare={handleShareBooking}
                isDownloading={downloadingId === booking.id}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-4">
          {pastBookings.length === 0 ? (
            <div className="text-center py-12">
              <Ticket className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                {getDictionaryText(dictionary.bookings?.noPastTitle, 'No Past Bookings')}
              </h3>
              <p className="text-muted-foreground mb-6">
                {getDictionaryText(dictionary.bookings?.noPastMessage, 'You don\'t have any past movie bookings')}
              </p>
              <Button asChild>
                <a href={`/${lang}`}>
                  {getDictionaryText(dictionary.bookings?.browseMovies, 'Browse Movies')}
                </a>
              </Button>
            </div>
          ) : (
            pastBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                lang={lang}
                dictionary={dictionary}
                formatDate={formatDate}
                getStatusBadge={getStatusBadge}
                onView={handleViewBooking}
                onDownload={handleDownloadTicket}
                onShare={handleShareBooking}
                isDownloading={downloadingId === booking.id}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface BookingCardProps {
  booking: EnrichedBooking;
  lang: Locale;
  dictionary: any;
  formatDate: (date: string | number | Date) => string;
  getStatusBadge: (booking: EnrichedBooking) => React.ReactNode;
  onView: (booking: EnrichedBooking) => void;
  onDownload: (booking: EnrichedBooking) => void;
  onShare: (booking: EnrichedBooking) => void;
  isDownloading: boolean;
}

function BookingCard({ 
  booking, 
  lang, 
  dictionary, 
  formatDate, 
  getStatusBadge, 
  onView, 
  onDownload, 
  onShare, 
  isDownloading 
}: BookingCardProps) {
  const movieTitle = booking.movie?.title?.[lang] || booking.movie?.title?.['en'] || 'N/A';
  const movieRating = booking.movie?.rating || 'N/A';
  const movieDuration = booking.movie?.duration || 'N/A';

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <CardContent className="p-0 flex">
        <div className="w-1/4 relative">
          <img 
            src={booking.movie?.posterUrl || '/api/placeholder/300/450'} 
            alt={movieTitle} 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-bold text-lg line-clamp-2">{movieTitle}</h3>
              <div className="flex items-center gap-2">
                {getStatusBadge(booking)}
                <span className="text-sm text-muted-foreground">#{booking.id}</span>
              </div>
            </div>
            
            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {formatDate(booking.showtimeDate)} - {booking.showtimeTime}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Cinema {booking.cinemaId}
              </p>
              <p className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {Array.isArray(booking.seats) ? booking.seats.join(', ') : booking.seats}
              </p>
              {movieRating !== 'N/A' && (
                <p className="flex items-center gap-2">
                  <Film className="w-4 h-4" />
                  {movieRating} • {movieDuration}
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-4">
            <div className="text-lg font-semibold text-primary">
              ${booking.totalPrice}
            </div>
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => onView(booking)}
                className="flex items-center gap-1"
              >
                <Eye className="w-3 h-3" />
                {getDictionaryText(dictionary.bookings?.view, 'View')}
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => onDownload(booking)}
                disabled={isDownloading}
                className="flex items-center gap-1"
              >
                {isDownloading ? (
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current" />
                ) : (
                  <Download className="w-3 h-3" />
                )}
                {getDictionaryText(dictionary.bookings?.download, 'Download')}
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => onShare(booking)}
                className="flex items-center gap-1"
              >
                <Share2 className="w-3 h-3" />
                {getDictionaryText(dictionary.bookings?.share, 'Share')}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 