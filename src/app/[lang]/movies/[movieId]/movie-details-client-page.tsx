
'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Clock, Film, PlayCircle, ChevronDown, Loader2 } from 'lucide-react';
import type { Movie, Showtime, Cinema } from '@/lib/db/schema';
import type { Locale } from '@/i18n.config';
import { format, addDays, isSameDay, startOfWeek, isBefore, startOfDay, parse } from 'date-fns';
import { ar as arSA, enUS } from 'date-fns/locale';
import { toZonedTime } from 'date-fns-tz';
import { useLocation } from '@/hooks/use-location-store';
import { getEnabledCinemas } from '@/components/actions';

interface MovieDetailsClientPageProps {
  lang: Locale;
  movie: Movie;
  allShowtimes: Showtime[];
  dictionary: any;
  timezone: string;
}

// Helper to generate the next 7 days for the date carousel
const generateDates = (lang: Locale) => {
  const dates = [];
  const today = startOfDay(new Date());
  const weekStartsOn = lang === 'ar' ? 6 : 0; // Saturday for AR, Sunday for EN
  const firstDayOfWeek = startOfWeek(today, { locale: lang === 'ar' ? arSA : enUS, weekStartsOn });
  
  for (let i = 0; i < 7; i++) {
    const date = addDays(firstDayOfWeek, i);
    // Hide days that are in the past
    if (isBefore(date, today)) {
      continue;
    }
    dates.push(date);
  }
  // if dates is empty (end of week), show today
  if (dates.length === 0) {
      dates.push(today);
  }
  return dates;
};

const getLocale = (lang: Locale) => lang === 'ar' ? arSA : enUS;

// Helper to convert YouTube URL to embeddable URL
const getEmbedUrl = (url: string | null | undefined): string | null => {
    if (!url) return null;
    try {
        const urlObj = new URL(url);
        let videoId: string | null = null;

        if (urlObj.hostname.includes('youtube.com')) {
            videoId = urlObj.searchParams.get('v');
        } else if (urlObj.hostname.includes('youtu.be')) {
            videoId = urlObj.pathname.slice(1);
        }

        if (videoId) {
            return `https://www.youtube.com/embed/${videoId}`;
        }
        
        // If it's a valid URL but not a recognizable YouTube link, return it as is.
        // This might work for some other embeddable video services.
        return url;

    } catch (e) {
        console.error("Invalid or unparsable trailer URL", e);
        return null; // Return null if the URL is completely invalid
    }
}


export function MovieDetailsClientPage({ lang, movie, allShowtimes, dictionary, timezone }: MovieDetailsClientPageProps) {
  const t = dictionary.movie;
  const [dates, setDates] = useState<Date[] | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const { cinemaId, setCinemaId } = useLocation();
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  
  const title = movie.title?.[lang] || movie.title?.['en'];
  const description = movie.description?.[lang] || movie.description?.['en'];
  const actors = movie.actors?.[lang] || movie.actors?.['en'] || [];
  const genre = movie.genre?.[lang] || movie.genre?.['en'];


  useEffect(() => {
    // Generate dates on the client side to avoid hydration mismatch.
    const generatedDates = generateDates(lang);
    setDates(generatedDates);
    setSelectedDate(generatedDates[0]);

    async function fetchCinemas() {
        const enabledCinemas = await getEnabledCinemas();
        setCinemas(enabledCinemas);
    }
    fetchCinemas();
  }, [lang]);

  const selectedCinema = useMemo(() => {
    return cinemas.find(c => c.id === cinemaId);
  }, [cinemas, cinemaId]);


  const filteredShowtimes = useMemo(() => {
    if (!selectedDate || !cinemaId) return [];
    return allShowtimes.filter(showtime => {
      if (showtime.cinemaId !== cinemaId) {
        return false;
      }
      // The showtime.date is already a Date object from the database, but in UTC.
      // We need to treat it as a local date in the target timezone for comparison.
      const showtimeDateInUTC = new Date(showtime.date);
      // This gives us the correct date part in the cinema's timezone
      const showtimeDateInCinemaTZ = toZonedTime(showtimeDateInUTC, timezone);
      
      return isSameDay(showtimeDateInCinemaTZ, selectedDate);
    });
  }, [allShowtimes, selectedDate, timezone, cinemaId]);


  const isShowtimeDisabled = (showtime: Showtime) => {
      if (!selectedDate) return true;

      const nowInCinemaTZ = toZonedTime(new Date(), timezone);

      // Create a date object for the showtime in the cinema's timezone
      const showtimeDateTime = parse(showtime.time, 'HH:mm', selectedDate);
      
      // Add 15 minutes to the showtime
      const showtimeWithGracePeriod = new Date(showtimeDateTime.getTime() + 15 * 60000);

      return isBefore(showtimeWithGracePeriod, nowInCinemaTZ);
  };
  
  const embedUrl = getEmbedUrl(movie.trailerUrl);
  
  const handleBookNowClick = () => {
    document.getElementById('showtimes-section')?.scrollIntoView({ behavior: 'smooth' });
  };


  return (
    <>
    <main className="flex-1 container mx-auto px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-4">{title}</h1>
      
      <div className="aspect-[2/3] relative rounded-lg overflow-hidden shadow-2xl shadow-primary/10 max-w-sm mx-auto">
          <Image
              src={movie.posterUrl!}
              alt={`Poster for ${title}`}
              fill
              className="object-cover"
              data-ai-hint={movie.dataAiHint || ''}
          />
      </div>
      
      <div className="my-6 flex items-center justify-center gap-4">
          <Button variant="outline" className="border-primary text-primary" onClick={() => setIsTrailerOpen(true)} disabled={!embedUrl}>
              <PlayCircle />
              <span>{t.playTrailer}</span>
          </Button>
          <Button size="lg" className="px-10" onClick={handleBookNowClick}>{t.bookNow}</Button>
      </div>

      <div className="max-w-2xl mx-auto text-center">
          <p className="text-muted-foreground mb-4">
              {description}
          </p>
          <p><span className="font-bold">{t.cast}:</span> <span className="text-muted-foreground">{actors.join(', ')}</span></p>
          <p><span className="font-bold">{t.director}:</span> <span className="text-muted-foreground">Christopher McQuarrie</span></p>
      </div>

      <div className="flex justify-center gap-6 my-8 text-muted-foreground">
          <div className="flex flex-col items-center gap-1">
              <div className="w-12 h-12 rounded-full border-2 border-primary/50 flex items-center justify-center text-primary font-bold">{movie.rating}</div>
              <span>{t.rating}</span>
          </div>
           <div className="flex flex-col items-center gap-1">
              <div className="w-12 h-12 rounded-full border-2 border-primary/50 flex items-center justify-center"><Film className="text-primary"/></div>
              <span>{genre}</span>
          </div>
           <div className="flex flex-col items-center gap-1">
              <div className="w-12 h-12 rounded-full border-2 border-primary/50 flex items-center justify-center"><Clock className="text-primary"/></div>
              <span>{movie.duration}</span>
          </div>
      </div>

      <Separator className="my-8 bg-primary/20" />

      <div id="showtimes-section">
           <div className="px-4">
            {!dates || !selectedDate ? (
                <div className="flex justify-center items-center h-28">
                    <Loader2 className="animate-spin" />
                </div>
            ) : (
              <Carousel
                  opts={{
                      align: "start",
                      direction: lang === 'ar' ? 'rtl' : 'ltr',
                  }}
                  className="w-full"
              >
                  <CarouselContent>
                      {dates.map((date, index) => (
                      <CarouselItem key={index} className="basis-1/4 md:basis-1/6 lg:basis-1/8">
                          <div className="p-1">
                              <Button 
                                variant={isSameDay(date, selectedDate) ? 'default' : 'outline'} 
                                className="w-full h-auto flex flex-col p-3"
                                onClick={() => setSelectedDate(date)}
                              >
                                  <span className="text-sm">{format(date, 'MMM', { locale: getLocale(lang) })}</span>
                                  <span className="text-2xl font-bold">{format(date, 'dd', { locale: getLocale(lang) })}</span>
                                  <span className="text-sm">{format(date, 'E', { locale: getLocale(lang) })}</span>
                              </Button>
                          </div>
                      </CarouselItem>
                      ))}
                  </CarouselContent>
                  <CarouselPrevious className="absolute left-0 top-1/2 -translate-y-1/2 disabled:hidden" />
                  <CarouselNext className="absolute right-0 top-1/2 -translate-y-1/2 disabled:hidden" />
              </Carousel>
            )}
           </div>
           
           <div className="flex flex-col md:flex-row gap-4 my-6">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="flex-1 justify-between">
                             <span>{selectedCinema ? (lang === 'ar' ? selectedCinema.nameAlt || selectedCinema.name : selectedCinema.name) : t.cinemaLocation}</span>
                            <ChevronDown />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                        {cinemas.map(cinema => (
                            <DropdownMenuItem key={cinema.id} onSelect={() => setCinemaId(cinema.id)}>
                                {lang === 'ar' ? cinema.nameAlt || cinema.name : cinema.name}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

               
           </div>

          <div className="bg-card/50 rounded-lg p-6">
               <div className="flex flex-wrap justify-center gap-3">
                  {filteredShowtimes.length > 0 ? (
                    filteredShowtimes.map(showtime => {
                      const isDisabled = isShowtimeDisabled(showtime);
                      return (
                        <Button 
                          asChild={!isDisabled} 
                          key={showtime.id} 
                          variant="outline" 
                          size="lg" 
                          className="min-w-[100px]"
                          disabled={isDisabled}
                          aria-disabled={isDisabled}
                        >
                          {isDisabled ? (
                              <span>{showtime.time}</span>
                          ) : (
                              <Link href={`/${lang}/book/${showtime.id}`}>
                                  {showtime.time}
                              </Link>
                          )}
                        </Button>
                      )
                    })
                  ) : (
                    <p className="text-muted-foreground w-full text-center">{t.noShowtimes}</p>
                  )}
              </div>
          </div>
        </div>
    </main>

    <Dialog open={isTrailerOpen} onOpenChange={setIsTrailerOpen}>
        <DialogContent className="max-w-3xl aspect-video p-0 border-0">
            <DialogHeader className="sr-only">
                <DialogTitle>{`${title || ''} Trailer`}</DialogTitle>
            </DialogHeader>
            {embedUrl && (
                <iframe 
                    width="100%" 
                    height="100%" 
                    src={embedUrl} 
                    title={`${title || ''} Trailer`}
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                    className="rounded-lg absolute inset-0"
                ></iframe>
            )}
        </DialogContent>
    </Dialog>
    </>
  );
}
