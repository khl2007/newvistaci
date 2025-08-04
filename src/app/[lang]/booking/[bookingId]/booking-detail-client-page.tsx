'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Ticket, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Film,
  Download,
  Share2,
  ArrowLeft,
  QrCode,
  CreditCard,
  Phone,
  Mail,
  Star,
  CheckCircle
} from 'lucide-react';
import type { Locale } from '@/i18n.config';
import { getDictionaryText } from '@/lib/dictionary-utils';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { Booking, Movie, Showtime } from '@/lib/db/schema';

interface BookingDetailClientPageProps {
  lang: Locale;
  dictionary: any;
  bookingId: string;
}

interface EnrichedBooking extends Booking {
  movie: Movie | null;
  // Removed showtime relation since we now store showtime data directly in booking
  // showtime: Showtime | null;
}

export function BookingDetailClientPage({ lang, dictionary, bookingId }: BookingDetailClientPageProps) {
  const { data: session, status } = useSession();
  const [booking, setBooking] = useState<EnrichedBooking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingTicket, setDownloadingTicket] = useState(false);
  const { toast } = useToast();

  // Fetch booking data
  useEffect(() => {
    async function fetchBooking() {
      if (!session?.user?.id) return;
      
      try {
        const response = await fetch(`/api/bookings/${bookingId}`);
        if (response.ok) {
          const data = await response.json();
          setBooking(data);
        } else {
          console.error('Failed to fetch booking');
        }
      } catch (error) {
        console.error('Error fetching booking:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchBooking();
  }, [bookingId, session?.user?.id]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Confirmed</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Pending</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-500/10 text-red-600 border-red-500/20">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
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

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Generate QR code data
  const generateQRData = (booking: EnrichedBooking) => {
    return booking.id;
  };

  // Handle Download Ticket as PDF
  const handleDownloadTicket = async () => {
    if (!booking || !booking.movie) return;
    
    setDownloadingTicket(true);
    
    try {
      const movieTitle = booking.movie.title?.[lang] || booking.movie.title?.['en'] || 'N/A';
      const movieRating = booking.movie.rating || 'N/A';
      const movieDuration = booking.movie.duration || 'N/A';
      const movieGenre = booking.movie.genre?.[lang] || booking.movie.genre?.['en'] || 'N/A';
      
      // Create a temporary div for the ticket content
      const ticketDiv = document.createElement('div');
      ticketDiv.style.position = 'absolute';
      ticketDiv.style.left = '-9999px';
      ticketDiv.style.top = '0';
      ticketDiv.style.width = '400px';
      ticketDiv.style.padding = '20px';
      ticketDiv.style.backgroundColor = 'white';
      ticketDiv.style.fontFamily = 'Arial, sans-serif';
      ticketDiv.style.fontSize = '12px';
      ticketDiv.style.lineHeight = '1.4';
      ticketDiv.style.color = 'black';
      
      ticketDiv.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="margin: 0; color: #1f2937; font-size: 24px; font-weight: bold;">GRAND CINEMAS</h1>
          <p style="margin: 5px 0; color: #6b7280; font-size: 14px;">Movie Ticket</p>
        </div>
        
        <div style="border: 2px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
            <div>
              <strong>Booking ID:</strong><br>
              <span style="font-size: 16px; color: #1f2937;">${booking.id}</span>
            </div>
            <div style="text-align: right;">
              <strong>Status:</strong><br>
              <span style="color: #059669; font-weight: bold;">${booking.status.toUpperCase()}</span>
            </div>
          </div>
          
          <div style="border-top: 1px solid #e5e7eb; padding-top: 15px; margin-bottom: 15px;">
            <h2 style="margin: 0 0 10px 0; color: #1f2937; font-size: 18px;">${movieTitle}</h2>
            <div style="display: flex; gap: 20px; margin-bottom: 10px;">
              ${movieRating !== 'N/A' ? `<span><strong>Rating:</strong> ${movieRating}</span>` : ''}
              ${movieDuration !== 'N/A' ? `<span><strong>Duration:</strong> ${movieDuration}</span>` : ''}
            </div>
            ${movieGenre !== 'N/A' ? `<p style="margin: 0; color: #6b7280;"><strong>Genre:</strong> ${movieGenre}</p>` : ''}
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                         <div>
               <strong>Date:</strong><br>
               ${formatDate(booking.showtimeDate)}
             </div>
             <div>
               <strong>Time:</strong><br>
               ${formatTime(booking.showtimeTime)}
             </div>
            <div>
              <strong>Cinema ID:</strong><br>
              ${booking.cinemaId}
            </div>
            <div>
              <strong>Seats:</strong><br>
              ${Array.isArray(booking.seats) ? booking.seats.join(', ') : booking.seats}
            </div>
            <div>
              <strong>Total Amount:</strong><br>
              $${booking.totalPrice}
            </div>
          </div>
          
          <div style="border-top: 1px solid #e5e7eb; padding-top: 15px;">
            <h3 style="margin: 0 0 10px 0; color: #1f2937;">Guest Information</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div>
                <strong>Name:</strong><br>
                ${booking.guestName || 'N/A'}
              </div>
              <div>
                <strong>Email:</strong><br>
                ${booking.guestEmail || 'N/A'}
              </div>
              <div>
                <strong>Phone:</strong><br>
                ${booking.guestPhone || 'N/A'}
              </div>
              <div>
                <strong>Address:</strong><br>
                ${booking.guestAddress || 'N/A'}
              </div>
            </div>
          </div>
        </div>
        
        <div style="text-align: center; margin-bottom: 20px;">
          <div id="qr-code-container" style="display: inline-block; padding: 10px; border: 1px solid #e5e7eb; border-radius: 4px;">
            <!-- QR Code will be rendered here -->
          </div>
          <p style="margin: 10px 0 0 0; color: #6b7280; font-size: 11px;">
            Present this QR code at the cinema entrance for entry
          </p>
        </div>
        
        <div style="border-top: 1px solid #e5e7eb; padding-top: 15px; text-align: center;">
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 6px;">
            <h4 style="margin: 0 0 10px 0; color: #1f2937;">Important Information</h4>
            <ul style="margin: 0; padding-left: 20px; text-align: left;">
              <li>Please arrive 15 minutes before the show time</li>
              <li>Present your QR code or ticket at the entrance</li>
              <li>Tickets are non-refundable and non-transferable</li>
              <li>No outside food or beverages allowed</li>
            </ul>
          </div>
        </div>
      `;
      
      document.body.appendChild(ticketDiv);
      
      // Add QR code to the ticket
      const qrContainer = ticketDiv.querySelector('#qr-code-container');
      if (qrContainer) {
        // Create QR code using a temporary React element
        const qrCodeElement = document.createElement('div');
        qrCodeElement.innerHTML = `
          <svg width="120" height="120" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" fill="white"/>
            <g id="qr-code-content">
              <!-- QR code will be generated here -->
            </g>
          </svg>
        `;
        qrContainer.appendChild(qrCodeElement);
        
                 // Generate QR code data
         const qrData = generateQRData(booking);
         // For now, we'll use a simple placeholder. In a real implementation,
         // you would use a QR code generation library that works with SVG
         qrContainer.innerHTML = `
           <div style="width: 120px; height: 120px; background: #f3f4f6; border: 1px solid #d1d5db; display: flex; align-items: center; justify-content: center; font-size: 10px; text-align: center; color: #6b7280;">
             QR Code<br>${qrData}
           </div>
         `;
      }
      
      // Convert to canvas and then to PDF
      const canvas = await html2canvas(ticketDiv, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });
      
      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth - 20; // 10mm margin on each side
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Add image to PDF
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      
      // Download PDF
      pdf.save(`ticket-${booking.id}.pdf`);
      
      // Clean up
      document.body.removeChild(ticketDiv);
      
      toast({
        title: getDictionaryText(dictionary.bookings?.downloadSuccessTitle, 'Ticket Downloaded'),
        description: getDictionaryText(dictionary.bookings?.downloadSuccessMessage, 'Your ticket has been downloaded successfully'),
        action: <CheckCircle className="w-4 h-4 text-green-600" />,
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: getDictionaryText(dictionary.bookings?.downloadErrorTitle, 'Download Failed'),
        description: getDictionaryText(dictionary.bookings?.downloadErrorMessage, 'Failed to download ticket. Please try again.'),
        variant: 'destructive',
      });
    } finally {
      setDownloadingTicket(false);
    }
  };

  // Handle Share Booking
  const handleShareBooking = async () => {
    if (!booking || !booking.movie) return;
    
    const movieTitle = booking.movie.title?.[lang] || booking.movie.title?.['en'] || 'N/A';
    
         const shareData = {
       title: `${movieTitle} - Grand Cinemas`,
       text: `I'm going to see ${movieTitle} at Grand Cinemas on ${formatDate(booking.showtimeDate)} at ${formatTime(booking.showtimeTime)}!`,
       url: `${window.location.origin}/${lang}/booking/${booking.id}`,
     };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        toast({
          title: getDictionaryText(dictionary.bookings?.shareSuccessTitle, 'Shared Successfully'),
          description: getDictionaryText(dictionary.bookings?.shareSuccessMessage, 'Your booking has been shared'),
          action: <CheckCircle className="w-4 h-4 text-green-600" />,
        });
      } else {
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
            {getDictionaryText(dictionary.bookings?.signInMessage, 'Please sign in to view your booking details')}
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

  if (!booking || !booking.movie) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <Ticket className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">
            {getDictionaryText(dictionary.bookings?.notFoundTitle, 'Booking Not Found')}
          </h2>
          <p className="text-muted-foreground mb-6">
            {getDictionaryText(dictionary.bookings?.notFoundMessage, 'The booking you are looking for could not be found')}
          </p>
          <Button asChild>
            <Link href={`/${lang}/bookings`}>
              {getDictionaryText(dictionary.bookings?.backToBookings, 'Back to Bookings')}
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const movieTitle = booking.movie.title?.[lang] || booking.movie.title?.['en'] || 'N/A';
  const movieRating = booking.movie.rating || 'N/A';
  const movieDuration = booking.movie.duration || 'N/A';
  const movieGenre = booking.movie.genre?.[lang] || booking.movie.genre?.['en'] || 'N/A';

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header with back button */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/${lang}/bookings`}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {getDictionaryText(dictionary.bookings?.backToBookings, 'Back to Bookings')}
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Booking Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Booking Header */}
          <Card className="bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm border border-border/30">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-2xl font-bold mb-2">
                    {movieTitle}
                  </CardTitle>
                  <div className="flex items-center gap-4 mb-4">
                    {getStatusBadge(booking.status)}
                    <span className="text-sm text-muted-foreground">
                      #{booking.id}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    {movieRating !== 'N/A' && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4" />
                        {movieRating}
                      </div>
                    )}
                    {movieDuration !== 'N/A' && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {movieDuration}
                      </div>
                    )}
                    {movieGenre !== 'N/A' && (
                      <div className="flex items-center gap-1">
                        <Film className="w-4 h-4" />
                        {movieGenre}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Booking Information */}
          <Card className="bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm border border-border/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Ticket className="w-5 h-5" />
                {getDictionaryText(dictionary.bookings?.bookingDetails, 'Booking Details')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                                     <div className="flex items-center gap-3">
                     <Calendar className="w-5 h-5 text-muted-foreground" />
                     <div>
                       <p className="font-medium">{formatDate(booking.showtimeDate)}</p>
                       <p className="text-sm text-muted-foreground">Date</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-3">
                     <Clock className="w-5 h-5 text-muted-foreground" />
                     <div>
                       <p className="font-medium">{formatTime(booking.showtimeTime)}</p>
                       <p className="text-sm text-muted-foreground">Time</p>
                     </div>
                   </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Cinema {booking.cinemaId}</p>
                      <p className="text-sm text-muted-foreground">Cinema</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{Array.isArray(booking.seats) ? booking.seats.join(', ') : booking.seats}</p>
                      <p className="text-sm text-muted-foreground">Seats</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">${booking.totalPrice}</p>
                      <p className="text-sm text-muted-foreground">Total Amount</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{formatDate(booking.bookingTime)}</p>
                      <p className="text-sm text-muted-foreground">Booked On</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Guest Information */}
          <Card className="bg-gradient-to-br  from-card/50 to-card/30 backdrop-blur-sm border border-border/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                {getDictionaryText(dictionary.bookings?.customerInfo, 'Guest Information')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{booking.guestName || 'Not provided'}</p>
                    <p className="text-sm text-muted-foreground">Name</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{booking.guestEmail || 'Not provided'}</p>
                    <p className="text-sm text-muted-foreground">Email</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{booking.guestPhone || 'Not provided'}</p>
                    <p className="text-sm text-muted-foreground">Phone</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{booking.guestAddress || 'Not provided'}</p>
                    <p className="text-sm text-muted-foreground">Address</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* QR Code and Actions */}
        <div className="space-y-6">
          {/* QR Code Card */}
          <Card className="bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm border border-border/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="w-5 h-5" />
                {getDictionaryText(dictionary.bookings?.ticketQR, 'Ticket QR Code')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center">
                <div className="bg-white p-4 rounded-lg shadow-lg">
                  <QRCodeSVG 
                    value={generateQRData(booking)}
                    size={200}
                    level="H"
                    includeMargin={true}
                  />
                </div>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                {getDictionaryText(dictionary.bookings?.qrInstructions, 'Present this QR code at the cinema entrance for entry')}
              </p>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card className="bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm border border-border/30">
            <CardHeader>
              <CardTitle>{getDictionaryText(dictionary.bookings?.actions, 'Actions')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {booking.status === 'confirmed' && (
                <Button 
                  onClick={handleDownloadTicket}
                  disabled={downloadingTicket}
                  className="w-full"
                  variant="outline"
                >
                  {downloadingTicket ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                  ) : (
                    <Download className="w-4 h-4 mr-2" />
                  )}
                  {downloadingTicket 
                    ? getDictionaryText(dictionary.bookings?.downloading, 'Downloading...') 
                    : getDictionaryText(dictionary.bookings?.download, 'Download Ticket')
                  }
                </Button>
              )}
              <Button 
                onClick={handleShareBooking}
                className="w-full"
                variant="outline"
              >
                <Share2 className="w-4 h-4 mr-2" />
                {getDictionaryText(dictionary.bookings?.share, 'Share Booking')}
              </Button>
            </CardContent>
          </Card>

          {/* Important Information */}
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 backdrop-blur-sm border border-blue-500/20">
            <CardHeader>
              <CardTitle className="text-blue-600">
                {getDictionaryText(dictionary.bookings?.importantInfo, 'Important Information')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p>{getDictionaryText(dictionary.bookings?.arriveEarly, 'Please arrive 15 minutes before the show time')}</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p>{getDictionaryText(dictionary.bookings?.presentQR, 'Present your QR code or ticket at the entrance')}</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p>{getDictionaryText(dictionary.bookings?.noRefunds, 'Tickets are non-refundable and non-transferable')}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 