
"use client";

import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useBookingStore } from '@/hooks/use-booking-store';

interface BookingTimerProps {
  dictionary: any;
  lang: Locale;
  movieId: string;
}

const TIMER_DURATION = 5 * 60; // 5 minutes in seconds

export function BookingTimer({ dictionary, lang, movieId }: BookingTimerProps) {
  const [remainingTime, setRemainingTime] = useState(TIMER_DURATION);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  const userSessionId = useBookingStore(state => state.userSessionId);

  useEffect(() => {
    // Reset timer whenever the session ID changes (i.e., new booking starts)
    setRemainingTime(TIMER_DURATION);

    const timer = setInterval(() => {
      setRemainingTime((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          setIsModalOpen(true);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    // Cleanup interval on component unmount or when session ID changes
    return () => clearInterval(timer);
  }, [userSessionId]);

  const handleModalAction = () => {
    setIsModalOpen(false);
    router.replace(`/${lang}/movies/${movieId}`);
  };

  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;

  return (
    <>
      <div className="flex items-center gap-2 text-xs sm:text-sm">
        <span className="hidden sm:inline">
          {dictionary.timeRemaining}
        </span>
         <span>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </span>
        <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
      </div>

      <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dictionary.sessionExpiredTitle || "Session Expired"}</AlertDialogTitle>
            <AlertDialogDescription>
              {dictionary.sessionExpired}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogAction onClick={handleModalAction}>
            {dictionary.sessionExpiredAction || "Return to Movie"}
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
