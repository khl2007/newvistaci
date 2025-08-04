
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useLocation } from '@/hooks/use-location-store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n.config';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import type { Cinema } from '@/lib/db/schema';
import { getEnabledCinemas } from './actions';

interface WelcomeGateProps {
  lang: Locale;
  dictionary: any;
}

export function WelcomeGate({ lang, dictionary }: WelcomeGateProps) {
  const { cinemaId, setCinemaId, hasHydrated } = useLocation();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [selectedCinema, setSelectedCinema] = useState<string | null>(null);
  const [isLoading, startTransition] = useTransition();

  useEffect(() => {
    if (hasHydrated && !cinemaId) {
      setIsOpen(true);
      startTransition(async () => {
        const enabledCinemas = await getEnabledCinemas();
        setCinemas(enabledCinemas);
      });
    }
  }, [cinemaId, hasHydrated]);

  const handleContinue = () => {
    if (selectedCinema) {
      setCinemaId(selectedCinema);
      setIsOpen(false);
      router.refresh(); // Refresh the page to fetch movies for the selected cinema
    }
  };

  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Welcome to Grand Cinemas</DialogTitle>
          <DialogDescription>
            Please select your preferred cinema to see movie times and book tickets.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Select onValueChange={setSelectedCinema} disabled={isLoading}>
            <SelectTrigger>
              <SelectValue placeholder={isLoading ? "Loading cinemas..." : "Select a cinema"} />
            </SelectTrigger>
            <SelectContent>
              {cinemas.map((cinema) => (
                <SelectItem key={cinema.id} value={cinema.id}>
                  {lang === 'ar' ? cinema.nameAlt : cinema.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button onClick={handleContinue} disabled={!selectedCinema}>
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
