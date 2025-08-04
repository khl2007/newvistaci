
import type { Movie, Showtime, Booking } from './db/schema';

export type { Movie, Showtime, Booking };

export interface Cinema {
  id: string;
  name: string;
  address: string;
}

export type SeatType = 'normal' | 'sofa' | 'wheelchair' | 'companion';

export interface Seat {
    id: string; // "A-1", "B-5", etc.
    row: string;
    physicalName: string; // The row identifier from Vista, e.g., "A", "VIP1"
    number: number;
    status: 'available' | 'unavailable' | 'selected';
    type: SeatType;
    price: number;
    ticketTypeCode?: string; // Vista TicketTypeCode
    groupId?: string; // For linking sofa seats
    companionTo?: string; // The ID of the wheelchair seat this is a companion to
    // Vista-specific data for API requests
    vistaPosition: {
        areaNumber: number;
        rowIndex: number;
        columnIndex: number;
    }
}

export interface SeatArea {
    name: string;
    rows: Seat[][];
}

export interface SeatingLayout {
    areas: SeatArea[];
}

export interface Concession {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  dataAiHint?: string;
}

const concessions: Concession[] = [
  { id: 'c1', name: 'Popcorn (Large)', price: 35, imageUrl: 'https://placehold.co/200x200/facc15/a16207', dataAiHint: 'popcorn bucket' },
  { id: 'c2', name: 'Popcorn (Medium)', price: 28, imageUrl: 'https://placehold.co/200x200/facc15/a16207', dataAiHint: 'popcorn box' },
  { id: 'c3', name: 'Soda (Large)', price: 20, imageUrl: 'https://placehold.co/200x200/ef4444/7f1d1d', dataAiHint: 'soda cup' },
  { id: 'c4', name: 'Nachos with Cheese', price: 32, imageUrl: 'https://placehold.co/200x200/fb923c/8a2e0f', dataAiHint: 'nachos cheese' },
  { id: 'c5', name: 'Hot Dog', price: 25, imageUrl: 'https://placehold.co/200x200/f87171/991b1b', dataAiHint: 'hot dog' },
  { id: 'c6', name: 'Water Bottle', price: 10, imageUrl: 'https://placehold.co/200x200/60a5fa/1e3a8a', dataAiHint: 'water bottle' },
];

export const getConcessions = (): Concession[] => concessions;

