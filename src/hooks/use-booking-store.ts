
import { create } from 'zustand';
import type { Seat, Concession } from '@/lib/mock-data';
import type { ActionResult } from '@/lib/form';

interface SelectedConcession extends Concession {
  quantity: number;
}

interface BookingState {
  selectedSeats: Seat[];
  selectedConcessions: SelectedConcession[];
  ticketsPrice: number;
  concessionsPrice: number;
  totalPrice: number;
  userSessionId: string | null;
  vistaOrderId: string | null;
  setUserSessionId: (sessionId: string) => void;
  setVistaOrderId: (orderId: string) => void;
  toggleSeat: (seat: Seat) => void;
  addSeats: (seats: Seat[]) => void;
  removeSeats: (seats: Seat[]) => void;
  addConcession: (concession: Concession) => void;
  removeConcession: (concessionId: string) => void;
  clearBooking: () => void;
  // For submitting the form from the footer
  completeBookingAction: (_prevState: any, formData: FormData) => Promise<ActionResult>;
  setCompleteBookingAction: (action: (_prevState: any, formData: FormData) => Promise<ActionResult>) => void;
}

const calculatePrices = (state: Pick<BookingState, 'selectedSeats' | 'selectedConcessions'>) => {
    const ticketsPrice = state.selectedSeats.reduce((total, seat) => total + seat.price, 0);
    const concessionsPrice = state.selectedConcessions.reduce((total, concession) => total + (concession.price * concession.quantity), 0);
    const totalPrice = ticketsPrice + concessionsPrice;
    return { ticketsPrice, concessionsPrice, totalPrice };
}

export const useBookingStore = create<BookingState>((set) => ({
  selectedSeats: [],
  selectedConcessions: [],
  ticketsPrice: 0,
  concessionsPrice: 0,
  totalPrice: 0,
  userSessionId: null,
  vistaOrderId: null,
  completeBookingAction: async () => ({ error: 'Action not initialized' }),
  setCompleteBookingAction: (action) => set({ completeBookingAction: action }),
  setUserSessionId: (sessionId) => set({ userSessionId: sessionId }),
  setVistaOrderId: (orderId) => set({ vistaOrderId: orderId }),
  toggleSeat: (seat) => set((state) => {
    const isSelected = state.selectedSeats.some(s => s.id === seat.id);
    const newSelectedSeats = isSelected
      ? state.selectedSeats.filter(s => s.id !== seat.id)
      : [...state.selectedSeats, seat];
    
    return { selectedSeats: newSelectedSeats, ...calculatePrices({ selectedSeats: newSelectedSeats, selectedConcessions: state.selectedConcessions }) };
  }),
  addSeats: (seatsToAdd) => set(state => {
      const newSeats = [...state.selectedSeats];
      seatsToAdd.forEach(seat => {
          if (!newSeats.some(s => s.id === seat.id)) {
              newSeats.push(seat);
          }
      });
      return { selectedSeats: newSeats, ...calculatePrices({ selectedSeats: newSeats, selectedConcessions: state.selectedConcessions }) };
  }),
  removeSeats: (seatsToRemove) => set(state => {
      const seatIdsToRemove = new Set(seatsToRemove.map(s => s.id));
      const newSelectedSeats = state.selectedSeats.filter(s => !seatIdsToRemove.has(s.id));
      return { selectedSeats: newSelectedSeats, ...calculatePrices({ selectedSeats: newSelectedSeats, selectedConcessions: state.selectedConcessions }) };
  }),
  addConcession: (concession) => set((state) => {
    const existingConcession = state.selectedConcessions.find(c => c.id === concession.id);
    let newSelectedConcessions;
    if (existingConcession) {
        newSelectedConcessions = state.selectedConcessions.map(c => 
            c.id === concession.id ? { ...c, quantity: c.quantity + 1 } : c
        );
    } else {
        newSelectedConcessions = [...state.selectedConcessions, { ...concession, quantity: 1 }];
    }
    return { selectedConcessions: newSelectedConcessions, ...calculatePrices({ selectedSeats: state.selectedSeats, selectedConcessions: newSelectedConcessions }) };
  }),
  removeConcession: (concessionId) => set((state) => {
    const concessionToRemove = state.selectedConcessions.find(c => c.id === concessionId);
    if (!concessionToRemove) return state;

    let newSelectedConcessions;
    if(concessionToRemove.quantity > 1) {
        newSelectedConcessions = state.selectedConcessions.map(c => 
            c.id === concessionId ? { ...c, quantity: c.quantity - 1 } : c
        );
    } else {
        newSelectedConcessions = state.selectedConcessions.filter(c => c.id !== concessionId);
    }
     return { selectedConcessions: newSelectedConcessions, ...calculatePrices({ selectedSeats: state.selectedSeats, selectedConcessions: newSelectedConcessions }) };
  }),
  clearBooking: () => set({ 
      selectedSeats: [], 
      selectedConcessions: [],
      ticketsPrice: 0,
      concessionsPrice: 0,
      totalPrice: 0, 
      userSessionId: null, 
      vistaOrderId: null 
    }),
}));
