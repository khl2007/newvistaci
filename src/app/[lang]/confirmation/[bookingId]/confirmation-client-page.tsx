
'use client';

import { notFound, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Calendar, 
  Clock, 
  Film, 
  Ticket, 
  Users, 
  Download,
  Share2,
  CheckCircle,
  Star,
  MapPin,
  CreditCard,
  Phone,
  Mail,
  QrCode
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Booking, Movie, Showtime, Cinema } from '@/lib/db/schema';
import { useBookingStore } from '@/hooks/use-booking-store';
import { useToast } from '@/hooks/use-toast';
import type { Locale } from '@/i18n.config';
import { QRCodeSVG } from 'qrcode.react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { getDictionaryText } from '@/lib/dictionary-utils';

type BookingWithUser = Booking & {
    user: {
        username: string;
        email: string;
    } | null;
};

interface ConfirmationClientPageProps {
    booking: BookingWithUser;
    dictionary: any;
    lang: Locale;
    movie: Movie;
    // Removed showtime and cinema props since we now store showtime data directly in booking
    // showtime: Showtime;
    // cinema: Cinema;
    currency: string;
}

export function ConfirmationClientPage({ booking, dictionary, lang, movie, currency }: ConfirmationClientPageProps) {
    const clearBookingStore = useBookingStore(state => state.clearBooking);
    const [downloadingTicket, setDownloadingTicket] = useState(false);
    const { toast } = useToast();
    
    useEffect(() => {
        // We clear the client-side booking store as soon as we land on the confirmation page.
        clearBookingStore();
    }, [clearBookingStore]);

    if (!booking || !movie) {
        notFound();
    }
    
    const customerName = booking.user?.username || booking.guestName;
    const customerEmail = booking.user?.email || booking.guestEmail;
    const movieTitle = movie.title?.[lang] || movie.title?.['en'] || 'N/A';
    const movieRating = movie.rating || 'N/A';
    const movieDuration = movie.duration || 'N/A';
    const movieGenre = movie.genre?.[lang] || movie.genre?.['en'] || 'N/A';
    const cinemaName = `Cinema ${booking.cinemaId}`; // Use cinema ID since we don't have cinema name in booking

    const dateLocale = lang === 'ar' ? 'ar-SA' : 'en-US';
    const dateOptions: Intl.DateTimeFormatOptions = { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric',
        calendar: 'gregory'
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
    const generateQRData = (booking: BookingWithUser) => {
        return booking.id;
    };

    // Handle Download Ticket as PDF
    const handleDownloadTicket = async () => {
        if (!booking || !movie) return;
        
        setDownloadingTicket(true);
        
        try {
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
                            <strong>Cinema:</strong><br>
                            ${cinemaName}
                        </div>
                        <div>
                            <strong>Seats:</strong><br>
                            ${Array.isArray(booking.seats) ? booking.seats.join(', ') : booking.seats}
                        </div>
                        <div>
                            <strong>Total Amount:</strong><br>
                            ${booking.totalPrice.toFixed(2)} ${currency}
                        </div>
                    </div>
                    
                    <div style="border-top: 1px solid #e5e7eb; padding-top: 15px;">
                        <h3 style="margin: 0 0 10px 0; color: #1f2937;">Guest Information</h3>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                            <div>
                                <strong>Name:</strong><br>
                                ${customerName || 'N/A'}
                            </div>
                            <div>
                                <strong>Email:</strong><br>
                                ${customerEmail || 'N/A'}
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
                title: getDictionaryText(dictionary.confirmation?.downloadSuccessTitle, 'Ticket Downloaded'),
                description: getDictionaryText(dictionary.confirmation?.downloadSuccessMessage, 'Your ticket has been downloaded successfully'),
                action: <CheckCircle className="w-4 h-4 text-green-600" />,
            });
        } catch (error) {
            console.error('Error generating PDF:', error);
            toast({
                title: getDictionaryText(dictionary.confirmation?.downloadErrorTitle, 'Download Failed'),
                description: getDictionaryText(dictionary.confirmation?.downloadErrorMessage, 'Failed to download ticket. Please try again.'),
                variant: 'destructive',
            });
        } finally {
            setDownloadingTicket(false);
        }
    };

    // Handle Share Booking
    const handleShareBooking = async () => {
        const shareData = {
            title: `${movieTitle} - Grand Cinemas`,
                         text: `I just booked ${movieTitle} at Grand Cinemas on ${formatDate(booking.showtimeDate)} at ${formatTime(booking.showtimeTime)}!`,
            url: `${window.location.origin}/${lang}/confirmation/${booking.id}`,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
                toast({
                    title: getDictionaryText(dictionary.confirmation?.shareSuccessTitle, 'Shared Successfully'),
                    description: getDictionaryText(dictionary.confirmation?.shareSuccessMessage, 'Your booking has been shared'),
                    action: <CheckCircle className="w-4 h-4 text-green-600" />,
                });
            } else {
                const shareText = `${shareData.title}\n${shareData.text}\n${shareData.url}`;
                await navigator.clipboard.writeText(shareText);
                
                toast({
                    title: getDictionaryText(dictionary.confirmation?.shareSuccessTitle, 'Copied to Clipboard'),
                    description: getDictionaryText(dictionary.confirmation?.shareClipboardMessage, 'Booking details copied to clipboard'),
                    action: <CheckCircle className="w-4 h-4 text-green-600" />,
                });
            }
        } catch (error) {
            toast({
                title: getDictionaryText(dictionary.confirmation?.shareErrorTitle, 'Share Failed'),
                description: getDictionaryText(dictionary.confirmation?.shareErrorMessage, 'Failed to share booking. Please try again.'),
                variant: 'destructive',
            });
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-2xl mx-auto">
                {/* Enhanced Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/10 rounded-full mb-4">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
                        {getDictionaryText(dictionary.confirmation?.title, 'Booking Confirmed!')}
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        {getDictionaryText(dictionary.confirmation?.subtitle, 'Your booking has been confirmed and sent to')} {customerEmail}
                    </p>
                </div>

                {/* Enhanced Main Card */}
                <Card className="bg-gradient-to-br from-card/80 to-card/30 backdrop-blur-sm border border-border/30 shadow-xl">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div className="flex-1">
                                <CardTitle className="text-2xl font-bold mb-2">{movieTitle}</CardTitle>
                                <div className="flex items-center gap-4 mb-2">
                                    {movieRating !== 'N/A' && (
                                        <div className="flex items-center gap-1">
                                            <Star className="w-4 h-4 text-yellow-500" />
                                            <span className="text-sm">{movieRating}</span>
                                        </div>
                                    )}
                                    {movieDuration !== 'N/A' && (
                                        <div className="flex items-center gap-1">
                                            <Clock className="w-4 h-4 text-muted-foreground" />
                                            <span className="text-sm">{movieDuration}</span>
                                        </div>
                                    )}
                                </div>
                                <CardDescription className="text-base">{movieGenre}</CardDescription>
                            </div>
                            <div className="text-right">
                                <Badge className="bg-green-500/10 text-green-600 border-green-500/20 mb-2">
                                    {getDictionaryText(dictionary.confirmation?.confirmed, 'Confirmed')}
                                </Badge>
                                <p className="font-bold text-primary">{cinemaName}</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex gap-6">
                            {/* Enhanced QR Code Section */}
                            <div className="w-1/3">
                                <div className="bg-white p-4 rounded-lg shadow-lg border border-border/30">
                                    <QRCodeSVG 
                                        value={generateQRData(booking)}
                                        size={180}
                                        level="H"
                                        includeMargin={true}
                                    />
                                </div>
                                <p className="text-xs text-center mt-3 text-muted-foreground">
                                    {getDictionaryText(dictionary.confirmation?.qrInstruction, 'Present this QR code at the cinema entrance for entry')}
                                </p>
                            </div>
                            
                            {/* Enhanced Details Section */}
                            <div className="flex-1 space-y-4">
                                <div className="grid grid-cols-1 gap-3">
                                                                          <div className="flex items-center justify-end gap-3">
                                          <span className="font-semibold">{formatDate(booking.showtimeDate)}</span>
                                          <Calendar className="w-5 h-5 text-primary"/>
                                      </div>
                                      <div className="flex items-center justify-end gap-3">
                                          <span className="font-semibold">{formatTime(booking.showtimeTime)}</span>
                                          <Clock className="w-5 h-5 text-primary"/>
                                      </div>
                                      <div className="flex items-center justify-end gap-3">
                                          <span className="font-semibold">{getDictionaryText(dictionary.confirmation?.screen, 'Screen')} {booking.id.slice(-1)}</span>
                                          <Film className="w-5 h-5 text-primary"/>
                                      </div>
                                    <Separator />
                                    <div className="flex items-center justify-end gap-3">
                                        <span className="font-semibold">{Array.isArray(booking.seats) ? booking.seats.length : 0} {getDictionaryText(dictionary.confirmation?.tickets, 'Tickets')}</span>
                                        <Ticket className="w-5 h-5 text-primary"/>
                                    </div>
                                    <div className="flex items-center justify-end gap-3">
                                        <span className="font-semibold">{Array.isArray(booking.seats) ? booking.seats.join(', ') : ''}</span>
                                        <Users className="w-5 h-5 text-primary"/>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <Separator className="my-6" />
                        
                        {/* Enhanced Customer and Total Section */}
                        <div className="flex justify-between items-center">
                            <div className="text-right">
                                <p className="text-sm text-muted-foreground">{getDictionaryText(dictionary.confirmation?.bookingFor, 'Booking for')}</p>
                                <p className="font-bold text-lg">{customerName}</p>
                                {customerEmail && (
                                    <p className="text-sm text-muted-foreground">{customerEmail}</p>
                                )}
                            </div>
                            <div className="text-left">
                                <p className="text-sm text-muted-foreground">{getDictionaryText(dictionary.confirmation?.total, 'Total Amount')}</p>
                                <p className="font-bold text-2xl text-primary">{booking.totalPrice.toFixed(2)} {currency}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Enhanced Action Buttons */}
                <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                    <Button 
                        onClick={handleDownloadTicket}
                        disabled={downloadingTicket}
                        variant="outline"
                        className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20 hover:from-primary/20 hover:to-primary/10"
                    >
                        {downloadingTicket ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                        ) : (
                            <Download className="w-4 h-4 mr-2" />
                        )}
                        {downloadingTicket 
                            ? getDictionaryText(dictionary.confirmation?.downloading, 'Downloading...') 
                            : getDictionaryText(dictionary.confirmation?.downloadTicket, 'Download Ticket')
                        }
                    </Button>
                    
                    <Button 
                        onClick={handleShareBooking}
                        variant="outline"
                        className="bg-gradient-to-r from-secondary/10 to-secondary/5 border-secondary/20 hover:from-secondary/20 hover:to-secondary/10"
                    >
                        <Share2 className="w-4 h-4 mr-2" />
                        {getDictionaryText(dictionary.confirmation?.share, 'Share Booking')}
                    </Button>
                    
                    <Link href={`/${lang}`}>
                        <Button className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70">
                            {getDictionaryText(dictionary.confirmation?.backToHome, 'Back to Home')}
                        </Button>
                    </Link>
                </div>

                {/* Important Information Card */}
                <Card className="mt-8 bg-gradient-to-br from-blue-500/10 to-blue-500/5 backdrop-blur-sm border border-blue-500/20">
                    <CardHeader>
                        <CardTitle className="text-blue-600 flex items-center gap-2">
                            <CheckCircle className="w-5 h-5" />
                            {getDictionaryText(dictionary.confirmation?.importantInfo, 'Important Information')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                        <div className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <p>{getDictionaryText(dictionary.confirmation?.arriveEarly, 'Please arrive 15 minutes before the show time')}</p>
                        </div>
                        <div className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <p>{getDictionaryText(dictionary.confirmation?.presentQR, 'Present your QR code or ticket at the entrance')}</p>
                        </div>
                        <div className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <p>{getDictionaryText(dictionary.confirmation?.noRefunds, 'Tickets are non-refundable and non-transferable')}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
