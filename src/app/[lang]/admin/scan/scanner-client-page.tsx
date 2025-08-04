
'use client';

import { useState, useRef, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getBookingDetailsByQRCode } from './actions';
import type { Booking, Movie, Showtime } from '@/lib/db/schema';
import type { Locale } from '@/i18n.config';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

// A simple QR scanner implementation would require a library.
// For this prototype, we will simulate the scanning process.
// A real implementation would use a library like 'html5-qrcode'.

type EnrichedBooking = Booking & {
  movie: Pick<Movie, 'title'> | null;
  showtime: Pick<Showtime, 'time' | 'date'> | null;
};

function BookingDetailsCard({ booking, lang }: { booking: EnrichedBooking; lang: Locale }) {
  const movieTitle = booking.movie?.title?.[lang] || booking.movie?.title?.['en'] || 'N/A';
  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle>Booking Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <p><strong>Customer:</strong> {booking.guestName || booking.userId}</p>
        <p><strong>Movie:</strong> {movieTitle}</p>
        <p><strong>Showtime:</strong> {booking.showtime ? new Date(booking.showtime.date).toLocaleDateString(lang) : 'N/A'} at {booking.showtime?.time}</p>
        <p><strong>Seats:</strong> {Array.isArray(booking.seats) ? booking.seats.join(', ') : ''}</p>
        <p><strong>Status:</strong> <Badge variant={booking.status === 'confirmed' ? 'default' : 'destructive'}>{booking.status}</Badge></p>
      </CardContent>
    </Card>
  );
}

export function ScannerClientPage({ lang }: { lang: Locale }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [scannedData, setScannedData] = useState<EnrichedBooking | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scanResult, setScanResult] = useState<'success' | 'error' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { toast } = useToast();

  // This would be replaced by a real QR scanner library's callback
  const handleScan = async (data: string | null) => {
    if (data && !isLoading) {
      setIsLoading(true);
      setScannedData(null);
      setScanResult(null);
      setErrorMessage(null);

      const result = await getBookingDetailsByQRCode(data);

      if (result.success && result.booking) {
        setScannedData(result.booking as EnrichedBooking);
        setScanResult('success');
        toast({ title: 'Scan Successful', description: 'Booking found.' });
      } else {
        setErrorMessage(result.error || 'Failed to retrieve booking.');
        setScanResult('error');
        toast({ title: 'Scan Failed', description: result.error, variant: 'destructive' });
      }
      setIsLoading(false);
    }
  };
  
  // MOCK SCANNER: Simulate scanning with a text input for the prototype
  const handleManualScan = (event: React.ChangeEvent<HTMLInputElement>) => {
      handleScan(event.target.value);
  }

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      }
    };

    getCameraPermission();
  }, [toast]);

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-md bg-muted rounded-lg overflow-hidden relative border">
        <video ref={videoRef} className="w-full aspect-video" autoPlay muted playsInline />
        {hasCameraPermission === false && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                <p className="text-white text-center">Camera access is required.<br/>Please enable it in your browser settings.</p>
            </div>
        )}
      </div>

       <div className="w-full max-w-md mt-4">
            <label htmlFor="manual-scan" className="text-sm font-medium text-muted-foreground">
                Manual Booking ID Entry (for testing)
            </label>
            <input
                id="manual-scan"
                type="text"
                className="w-full mt-1 p-2 border rounded-md"
                placeholder="Enter booking ID..."
                onChange={handleManualScan}
                disabled={isLoading}
            />
        </div>

      {isLoading && (
        <div className="mt-4 flex items-center gap-2">
            <Loader2 className="animate-spin" />
            <span>Validating ticket...</span>
        </div>
      )}

      {scanResult === 'success' && scannedData && (
          <Alert variant="default" className="mt-4 w-full max-w-md border-green-500">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <AlertTitle className="text-green-500">Booking Confirmed</AlertTitle>
              <AlertDescription>
                  This ticket is valid.
              </AlertDescription>
          </Alert>
      )}

       {scanResult === 'error' && (
          <Alert variant="destructive" className="mt-4 w-full max-w-md">
              <XCircle className="h-4 w-4" />
              <AlertTitle>Invalid Ticket</AlertTitle>
              <AlertDescription>
                  {errorMessage}
              </AlertDescription>
          </Alert>
      )}

      {scannedData && (
        <div className="w-full max-w-md">
            <BookingDetailsCard booking={scannedData} lang={lang} />
        </div>
      )}
    </div>
  );
}
