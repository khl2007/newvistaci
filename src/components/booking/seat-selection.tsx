
'use client';

import { useState, useRef, MouseEvent, useLayoutEffect, useCallback } from 'react';
import type { SeatingLayout, Seat } from '@/lib/mock-data';
import { useBookingStore } from '@/hooks/use-booking-store';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Accessibility, User, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';


interface SeatSelectionProps {
  layout: SeatingLayout;
  dictionary: any;
}

function SeatIcon({ type, status, isSelected, ...props }: React.SVGProps<SVGSVGElement> & { type: Seat['type'], status: Seat['status'], isSelected: boolean }) {
  const iconProps = { ...props, className: cn('w-full h-full', props.className) };
  
  const iconColor = isSelected ? 'hsl(var(--primary))' : status === 'available' ? 'hsl(var(--primary))' : '#d7d5d5';
  const iconFillColor = isSelected ? 'hsl(var(--primary))' : status === 'available' ? 'transparent' : '#d7d5d5';

  switch (type) {
    case 'wheelchair':
      return <Accessibility {...iconProps} fill={iconFillColor} stroke={iconColor} strokeWidth={1.5} />;
    case 'companion':
      return <User {...iconProps} fill={iconFillColor} stroke={iconColor} strokeWidth={1.5} />;
    case 'sofa':
    case 'normal':
    default:
        return (
            <svg width="24" height="30" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg" {...iconProps}>
                <path d="M20 18H4V9C4 5.13401 7.13401 2 11 2H13C16.866 2 20 5.13401 20 9V18Z"
                    stroke={iconColor}
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    fill={iconFillColor}
                />
            </svg>
        );
  }
}


const isSeatOccupied = (seat: Seat | undefined | null, selectedSeats: Seat[]): boolean => {
    if (!seat) return false;
    if (seat.status === 'unavailable') return true;
    if (selectedSeats.some(s => s.id === seat.id)) return true;
    return false;
}

const wouldBeOrphaned = (seatIndex: number, row: (Seat | null)[], selectedSeats: Seat[]): boolean => {
    const isLeftOccupied = isSeatOccupied(row[seatIndex - 1], selectedSeats);
    const isRightOccupied = isSeatOccupied(row[seatIndex + 1], selectedSeats);
    
    const hasNeighbors = row[seatIndex - 1] !== undefined || row[seatIndex + 1] !== undefined;
    
    return hasNeighbors && isLeftOccupied && isRightOccupied;
}

const isSelectionValid = (seatToToggle: Seat, layout: SeatingLayout, selectedSeats: Seat[]): boolean => {
    const allRows = layout.areas.flatMap(area => area.rows);
    const seatRow = allRows.find(r => r.some(s => s && s.id === seatToToggle.id));
    if (!seatRow) return false;

    let futureSelectedSeats: Seat[];
    const isSelecting = !selectedSeats.some(s => s.id === seatToToggle.id);
    if (isSelecting) {
        futureSelectedSeats = [...selectedSeats, seatToToggle];
    } else {
        futureSelectedSeats = selectedSeats.filter(s => s.id !== seatToToggle.id);
    }
    
    const maxSeatNumberInLayout = Math.max(...layout.areas.flatMap(area => area.rows).flat().map(s => s?.number || 0));
    
    const fullRow: (Seat | null)[] = [];
    for (let i = 1; i <= maxSeatNumberInLayout; i++) {
        const seatInRow = seatRow.find(s => s && s.number === i);
        fullRow.push(seatInRow || null);
    }

    for (let i = 0; i < fullRow.length; i++) {
        const seat = fullRow[i];
        if (seat && seat.status === 'available' && !futureSelectedSeats.some(s => s.id === seat.id)) {
             if (wouldBeOrphaned(i, fullRow, futureSelectedSeats)) {
                return false; 
            }
        }
    }

    return true;
};


export function SeatSelection({ layout, dictionary }: SeatSelectionProps) {
  const { selectedSeats, toggleSeat, addSeats, removeSeats } = useBookingStore();
  const { toast } = useToast();
  const allSeatsInLayout = layout.areas.flatMap(area => area.rows).flat();
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [scrollPos, setScrollPos] = useState({ left: 0, top: 0 });
  const dragTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const centerContent = useCallback(() => {
    if (scrollContainerRef.current) {
      const scrollable = scrollContainerRef.current;
      scrollable.scrollLeft = (scrollable.scrollWidth - scrollable.clientWidth) / 2;
      scrollable.scrollTop = (scrollable.scrollHeight - scrollable.clientHeight) / 2;
    }
  }, []);


  const calculateInitialScale = useCallback(() => {
    if (scrollContainerRef.current && contentRef.current) {
        const viewportWidth = scrollContainerRef.current.clientWidth;
        const contentWidth = contentRef.current.scrollWidth;
        
        if (contentWidth > viewportWidth) {
            const newScale = (viewportWidth / contentWidth) * 0.95; 
            setScale(newScale);
        } else {
            setScale(1);
        }
        
        setTimeout(centerContent, 0);
    }
  }, [centerContent]);

  useLayoutEffect(() => {
    calculateInitialScale();
    window.addEventListener('resize', calculateInitialScale);
    return () => window.removeEventListener('resize', calculateInitialScale);
  }, [calculateInitialScale, layout]);


  const onMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (!scrollContainerRef.current) return;
    
    dragTimeoutRef.current = setTimeout(() => {
        setIsDragging(true);
    }, 150);

    setStartPos({ x: e.clientX, y: e.clientY });
    setScrollPos({ 
      left: scrollContainerRef.current.scrollLeft, 
      top: scrollContainerRef.current.scrollTop 
    });
    scrollContainerRef.current.style.cursor = 'grab';
  };

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !scrollContainerRef.current) return;
    e.preventDefault();
    scrollContainerRef.current.style.cursor = 'grabbing';
    const dx = e.clientX - startPos.x;
    const dy = e.clientY - startPos.y;
    scrollContainerRef.current.scrollLeft = scrollPos.left - dx;
    scrollContainerRef.current.scrollTop = scrollPos.top - dy;
  };

  const onMouseLeaveOrUp = () => {
    if (dragTimeoutRef.current) {
        clearTimeout(dragTimeoutRef.current);
        dragTimeoutRef.current = null;
    }
    setIsDragging(false);
    if (scrollContainerRef.current) {
        scrollContainerRef.current.style.cursor = 'grab';
    }
  };

  const handleSeatClick = (seat: Seat) => {
    if (isDragging || dragTimeoutRef.current) return;

    if (seat.status === 'unavailable') return;
    
    const isCurrentlySelected = selectedSeats.some(s => s.id === seat.id);

    if (seat.type === 'sofa' && seat.groupId) {
        const sofaGroup = allSeatsInLayout.filter(s => s && s.groupId === seat.groupId) as Seat[];
        const isSofaSelected = selectedSeats.some(s => s.groupId === seat.groupId);
        if (isSofaSelected) {
            removeSeats(sofaGroup);
        } else {
            addSeats(sofaGroup);
        }
        return;
    }
    
    if (seat.type === 'companion' && seat.companionTo) {
        const wheelchairSeatSelected = selectedSeats.some(s => s.id === seat.companionTo);
        if (!wheelchairSeatSelected && !isCurrentlySelected) {
            toast({
                title: dictionary.seatSelectionErrorTitle,
                description: "Please select the corresponding wheelchair seat first.",
                variant: 'destructive',
            });
            return;
        }
    }

    if (!isSelectionValid(seat, layout, selectedSeats)) {
        toast({
            title: dictionary.seatSelectionErrorTitle,
            description: dictionary.seatSelectionErrorDescription,
            variant: 'destructive',
        });
        return;
    }
    toggleSeat(seat);
  };

  return (
    <div className="flex flex-col items-center w-full relative">
         <div className="w-full flex justify-center items-center gap-4 mb-4">
            <div className="flex-1 flex justify-center items-center flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-sm border border-primary" />
                    <span>{dictionary.seatKey.available}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-sm bg-muted" />
                    <span>{dictionary.seatKey.unavailable}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-sm bg-primary" />
                    <span>{dictionary.seatKey.selected}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Accessibility className="w-4 h-4 text-primary" />
                    <span>Wheelchair</span>
                </div>
                <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    <span>Companion</span>
                </div>
            </div>
        </div>

        <div className="absolute top-0 right-0 z-10 flex flex-col gap-2">
            <Button variant="outline" size="icon" onClick={() => setScale(s => Math.max(0.2, s - 0.1))}>
                <ZoomOut className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => setScale(s => Math.min(2, s + 0.1))}>
                <ZoomIn className="w-4 h-4" />
            </Button>
        </div>

        <div 
            ref={scrollContainerRef}
            className="w-full h-[50vh] md:h-[60vh] overflow-auto cursor-grab [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseLeaveOrUp}
            onMouseLeave={onMouseLeaveOrUp}
        >
            <div 
                className="relative w-[200%] h-[200%] grid place-items-center"
            >
                <div
                    ref={contentRef}
                    className="space-y-8 transition-transform duration-300 w-max"
                    style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}
                    dir="ltr"
                >
                    {layout.areas.map((area, areaIndex) => {
                        const maxSeatsInRow = area.rows.reduce((max, row) => Math.max(max, ...row.map(s => s?.number || 0)), 0);
                        return (
                            <div key={areaIndex}>
                                <div className="space-y-2">
                                    {area.rows.map((row, rowIndex) => (
                                        <div key={rowIndex} className="flex items-center gap-2 md:gap-4">
                                            <span className="w-6 text-center text-muted-foreground font-mono text-sm">{row[0]?.row}</span>
                                            <div 
                                                className="flex-1 grid gap-1.5 md:gap-2 justify-items-center"
                                                style={{ gridTemplateColumns: `repeat(${maxSeatsInRow}, minmax(0, 1fr))` }}
                                            >
                                                {row.map((seat) => {
                                                    if (!seat) return <div key={Math.random()} />;
                                                    const isSelected = selectedSeats.some(s => s.id === seat.id);

                                                    return (
                                                    <button
                                                        key={seat.id}
                                                        onClick={() => handleSeatClick(seat)}
                                                        disabled={seat.status === 'unavailable'}
                                                        className={cn('transition-transform disabled:cursor-not-allowed disabled:opacity-30 hover:scale-110 active:scale-100 aspect-square')}
                                                        title={`Row ${seat.row}, Seat ${seat.number}`}
                                                        style={{ gridColumn: seat.number }}
                                                    >
                                                        <SeatIcon type={seat.type} status={seat.status} isSelected={isSelected} />
                                                    </button>
                                                    );
                                                })}
                                            </div>
                                            <span className="w-6 text-center text-muted-foreground font-mono text-sm">{row[0]?.row}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    </div>
  );
}
