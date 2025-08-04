
/**
 * @file This file contains functions for interacting with the Vista API.
 * It uses a centralized client to handle authentication.
 */
import { get, post } from './vista-client';
import type { Movie, Showtime } from './db/schema';
import type { Seat, SeatingLayout, SeatType, Concession } from './mock-data';
import type { AxiosError } from 'axios';
import type { Cinema } from './db/schema';

// --- API Request/Response Types (based on documentation) ---
interface VistaApiCinema {
    ID: string;
    Name: string;
    NameAlt: string;
    City: string | null;
}

interface VistaCinemasODataResponse {
    value: VistaApiCinema[];
}


interface CreateOrderResponse {
    order: {
        userSessionId: string;
    }
}


export interface SetTicketsForOrderRequest {
    cinemaId: string;
    sessionId: string;
    userSessionId: string;
    selectedSeats: Seat[];
}

interface SetTicketsRequest {
    tickets: {
        ticketDetails?: {
             ticketTypeCode: string;
        };
        seats: {
            areaNumber: number;
            rowIndex: number;
            columnIndex: number;
        }[];
    }[];
}

interface SetTicketsResponse {
    order: {
        userSessionId: string;
        orderTotalValueInCents: number;
        sessions: {
            id: number;
            tickets: {
                ticketDetails: any;
                seats: any[];
            }[];
        }[];
    }
    // And other properties as needed...
}

interface CancelOrderRequest {
    userSessionId: string;
}

interface CancelOrderResponse {
    Result: number; // 0 for success
    ErrorDescription: string | null;
    OrderNotFound: boolean;
}


// Represents a single film from the GET /OData.svc/GetNowShowingScheduledFilms response
interface VistaApiFilm {
    ScheduledFilmId: string;
    CinemaId: string;
    Title: string;
    TitleAlt: string;
    Rating: string;
    RunTime: string; // In minutes, e.g., "124"
    Synopsis: string;
    SynopsisAlt: string;
    GraphicUrl: string; // This is the poster image
    GenreId?: string;
    Cast: { FirstName: string; LastName: string }[];
    Sessions: VistaApiSession[];
    TrailerUrl: string;
    OpeningDate: string; // ISO Date string for coming soon movies
}

interface VistaApiSession {
    SessionId: string;
    CinemaId: string;
    ScheduledFilmId: string;
    Showtime: string; // ISO Date string
    SeatsAvailable: number;
    IsAllocatedSeating: boolean; // Important for UI flow
}

// Represents the top-level OData response for films
interface VistaFilmsODataResponse {
    value: VistaApiFilm[];
}

// Represents the response for a seat layout based on the new documentation
interface VistaSeatPosition {
    AreaNumber: number;
    RowIndex: number;
    ColumnIndex: number;
}

interface VistaSeat {
    Position: VistaSeatPosition;
    Id: string;
    Status: number; // 0=available, 1=sold, 3=wheelchair, 4=locked, 5=broken
    SeatStyle: number; // 0=Normal, 1=Sofa, 3=Wheelchair, 4=Companion
    SeatsInGroup: VistaSeatPosition[];
    OriginalStatus: number;
    PhysicalName?: string;
    RowCharacter?: string;
}

interface VistaSeatLayoutRow {
    PhysicalName: string; // The row letter, e.g. "A"
    Seats: VistaSeat[];
}

interface VistaSeatLayoutArea {
    AreaCategoryCode: string;
    Description: string;
    HasSofaSeating: boolean;
    IsAllocated: boolean;
    NumberOfSeats: number;
    Rows: VistaSeatLayoutRow[];
    AreaNumber: number; 
}

interface VistaSeatLayoutData {
    Areas: VistaSeatLayoutArea[];
    BoundaryRight: number;
    BoundaryLeft: number;
}

interface VistaSeatLayoutResponse {
    SeatLayoutData: VistaSeatLayoutData;
    ErrorDescription?: string;
}


// Represents a single ticket object from the /tickets endpoint
interface VistaApiTicket {
    CinemaId: string;
    TicketTypeCode: string;
    TicketCode: string;
    AreaCategoryCode: string;
    HeadOfficeGroupingCode: string;
    Description: string;
    DescriptionAlt: string;
    LongDescription: string;
    LongDescriptionAlt: string;
    IsChildOnlyTicket: boolean;
    IsPackageTicket: boolean;
    IsRedemptionTicket: boolean;
    IsComplimentaryTicket: boolean;
    PriceGroupCode: string;
    PriceInCents: number;
}

// Represents the top-level response from the /tickets endpoint
interface VistaTicketsResponse {
    ResponseCode: number;
    ErrorDescription: string | null;
    Tickets: VistaApiTicket[];
}

// Represents a single concession item from the API
interface VistaApiConcession {
    Id: string;
    Description: string;
    PriceInCents: number;
    HeadOfficeItemCode: string;
    ImageUrl?: string;
    // ... other properties as needed
}

// Represents the response for the concessions endpoint
interface VistaConcessionsResponse {
    ConcessionItems: VistaApiConcession[];
    ResponseResult: number; // 0 for success
    ErrorDescription: string | null;
}


type MovieWithShowtimes = Omit<Movie, 'title' | 'description' | 'genre' | 'actors'> & {
    showtimes: Omit<Showtime, 'attributes'>[];
    title: { [key: string]: string };
    description: { [key: string]: string };
    genre: { [key: string]: string };
    actors: { [key: string]: string[] };
};

/**
 * Fetches the list of cinemas from the Vista OData API.
 * @returns A promise that resolves to an array of Cinema objects.
 */
export async function getCinemasFromApi(): Promise<Omit<Cinema, 'isEnabled'>[]> {
    console.log('[VISTA] Fetching all cinemas...');
    const endpoint = 'OData.svc/Cinemas';

    try {
        const response: VistaCinemasODataResponse = await get(endpoint);
        return response.value.map(cinema => ({
            id: cinema.ID,
            name: cinema.Name,
            nameAlt: cinema.NameAlt,
            city: cinema.City,
        }));
    } catch (error) {
        console.error('[VISTA] Failed to fetch cinemas:', error);
        return [];
    }
}

/**
 * Creates a new order session with Vista and returns the userSessionId.
 */
export async function createOrder(cinemaId: string): Promise<string> {
    console.log(`[VISTA] Creating a new order for cinema ${cinemaId}`);
    const endpoint = 'orders';
    
    const response: CreateOrderResponse = await post(endpoint, {cinemaId});

    if (!response.order || !response.order.userSessionId) {
        throw new Error('Failed to create order session: Invalid response from Vista API.');
    }

    console.log(`[VISTA] Created new order with userSessionId: ${response.order.userSessionId}`);
    return response.order.userSessionId;
}

/**
 * Fetches the list of movies from the Vista OData API.
 * @param cinemaId The ID of the cinema.
 * @param expandSessions Whether to expand the sessions for each movie.
 * @returns A promise that resolves to an array of Movie objects, with showtimes if expanded.
 */
export async function getMoviesFromApi(cinemaId: string, expandSessions: boolean = false): Promise<MovieWithShowtimes[]> {
    console.log(`[VISTA] Fetching movies for cinema ${cinemaId}`);
    
    const endpoint = expandSessions 
        ? 'OData.svc/GetNowShowingScheduledFilms?$expand=Sessions,Cast'
        //? `OData.svc/Cinemas('${cinemaId}')/ScheduledFilms?$expand=Sessions,Film` // Alternative endpoint
        : 'OData.svc/GetNowShowingScheduledFilms?$expand=Cast';
        
    const response: VistaFilmsODataResponse = await get(endpoint);
    const apiFilms = response.value;
    
    // Transform the API response into our application's Movie type
    return apiFilms.map(film => ({
        id: film.ScheduledFilmId,
        cinemaId: film.CinemaId,
        title: { en: film.Title, ar: film.TitleAlt },
        posterUrl: film.GraphicUrl || 'https://placehold.co/400x600',
        rating: film.Rating,
        duration: film.RunTime ? `${Math.floor(parseInt(film.RunTime) / 60)}h ${parseInt(film.RunTime) % 60}m` : 'N/A',
        description: { en: film.Synopsis, ar: film.SynopsisAlt },
        genre: { en: film.GenreId?.replace(/,/g, ', ') || 'N/A', ar: film.GenreId?.replace(/,/g, ', ') || 'N/A' },
        actors: { 
            en: film.Cast?.map(c => `${c.FirstName} ${c.LastName}`) || [], 
            ar: film.Cast?.map(c => `${c.FirstName} ${c.LastName}`) || []
        },
        trailerUrl: film.TrailerUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        dataAiHint: film.Title.toLowerCase().split(' ').slice(0, 2).join(' '), // simple hint
        status: 'active',
        openingDate: film.OpeningDate ? film.OpeningDate : null,
        showtimes: expandSessions ? (film.Sessions || []).map(session => {
            const showtimeDate = new Date(session.Showtime);
            return {
                id: session.SessionId,
                movieId: session.ScheduledFilmId,
                cinemaId: session.CinemaId,
                date: session.Showtime, // Keep as ISO string for serialization
                time: showtimeDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
                availableSeats: session.SeatsAvailable,
                totalSeats: 120, // This data is not in the API response, so we mock it.
            };
        }) : [],
    }));
}

/**
 * Fetches the list of "Coming Soon" movies from the Vista OData API.
 * @param cinemaId The ID of the cinema.
 * @returns A promise that resolves to an array of Movie objects.
 */
export async function getComingSoonMoviesFromVista(cinemaId: string): Promise<Movie[]> {
    console.log(`[VISTA] Fetching coming soon movies for cinema ${cinemaId}`);
    
    const endpoint = `OData.svc/GetComingSoonScheduledFilms?$filter=CinemaId%20eq%20'${cinemaId}'&$expand=Cast`;
        
    const response: VistaFilmsODataResponse = await get(endpoint);
    const apiFilms = response.value;
    
    return apiFilms.map(film => ({
        id: film.ScheduledFilmId,
        cinemaId: film.CinemaId,
        title: { en: film.Title, ar: film.TitleAlt },
        posterUrl: film.GraphicUrl || 'https://placehold.co/400x600',
        rating: film.Rating,
        duration: film.RunTime ? `${Math.floor(parseInt(film.RunTime) / 60)}h ${parseInt(film.RunTime) % 60}m` : 'N/A',
        description: { en: film.Synopsis, ar: film.SynopsisAlt },
        genre: { en: film.GenreId?.replace(/,/g, ', ') || 'N/A', ar: film.GenreId?.replace(/,/g, ', ') || 'N/A' },
        actors: { 
            en: film.Cast?.map(c => `${c.FirstName} ${c.LastName}`) || [], 
            ar: film.Cast?.map(c => `${c.FirstName} ${c.LastName}`) || []
        },
        trailerUrl: film.TrailerUrl,
        dataAiHint: film.Title.toLowerCase().split(' ').slice(0, 2).join(' '),
        status: 'coming_soon',
        openingDate: film.OpeningDate ? film.OpeningDate : null,
    }));
}


const getSeatTypeFromStyleAndStatus = (style: number, status: number): SeatType => {
    if (status === 3) return 'wheelchair';
    switch (style) {
        case 1: return 'sofa';
        case 4: return 'companion';
        default: return 'normal';
    }
};

const getSeatAvailability = (status: number): 'available' | 'unavailable' => {
     // 0=available, 3=wheelchair (available)
    if (status === 0 || status === 3) {
        return 'available';
    }
    // Any other status (1=sold, 4=locked, 5=broken, etc.) is unavailable
    return 'unavailable';
}

/**
 * Fetches the seating layout for a given showtime.
 */
export async function getSeatingLayoutFromApi(cinemaId: string, sessionId: string): Promise<SeatingLayout | null> {
    console.log(`[VISTA] Getting seating layout for session ${sessionId} in cinema ${cinemaId}`);

    try {
        const layoutEndpoint = `RESTData.svc/cinemas/${cinemaId}/sessions/${sessionId}/seat-plan`;
        const ticketsEndpoint = `RESTData.svc/cinemas/${cinemaId}/sessions/${sessionId}/tickets`;

        // Fetch both layout and ticket prices concurrently
        const [layoutResponse, ticketsData] = await Promise.all([
            get(layoutEndpoint),
            get(ticketsEndpoint)
        ]);
        
        const response: VistaSeatLayoutResponse = layoutResponse;
        
        if (!response || !response.SeatLayoutData || response.ErrorDescription) {
            console.error('[VISTA] Invalid or error in seat layout response:', response.ErrorDescription || response);
            return null;
        }
        
        const ticketsResponse: VistaTicketsResponse = ticketsData;
        if (!ticketsResponse || !Array.isArray(ticketsResponse.Tickets) || ticketsResponse.Tickets.length === 0) {
            console.error('[VISTA] Invalid or error in tickets response:', ticketsResponse.ErrorDescription || ticketsResponse);
            return null;
        }

        // Create a price map from AreaCategoryCode to price and ticket type code
        const ticketInfoMap = new Map<string, { price: number; ticketTypeCode: string }>();
        ticketsResponse.Tickets.forEach(ticket => {
             // We only store the first ticket type we find for a given area (e.g., the standard 'Adult' ticket)
            if (!ticketInfoMap.has(ticket.AreaCategoryCode)) {
                ticketInfoMap.set(ticket.AreaCategoryCode, {
                    price: ticket.PriceInCents / 100,
                    ticketTypeCode: ticket.TicketTypeCode,
                });
            }
        });
        
        const seatLayout: SeatingLayout = { areas: [] };

        response.SeatLayoutData.Areas.forEach(apiArea => {
            const seatMap = new Map<string, Seat>(); // For quick lookups by position within an area
            const ticketInfo = ticketInfoMap.get(apiArea.AreaCategoryCode) || { price: 75.00, ticketTypeCode: '0001' }; // Default info

            const areaSeats: Seat[] = apiArea.Rows.flatMap(row => 
                row.Seats.map(apiSeat => {
                    const seatNumber = apiSeat.Position.ColumnIndex + 1;
                    const seat: Seat = {
                        id: `${row.PhysicalName}-${seatNumber}`, // Use physical name for a readable ID
                        row: row.PhysicalName,
                        physicalName: row.PhysicalName,
                        number: seatNumber,
                        status: getSeatAvailability(apiSeat.Status),
                        type: getSeatTypeFromStyleAndStatus(apiSeat.SeatStyle, apiSeat.Status),
                        price: ticketInfo.price,
                        ticketTypeCode: ticketInfo.ticketTypeCode,
                        groupId: apiSeat.SeatStyle === 1 && apiSeat.SeatsInGroup.length > 0 ? `${apiArea.AreaNumber}-sofa-${row.PhysicalName}-${apiSeat.SeatsInGroup[0].ColumnIndex}` : undefined,
                        vistaPosition: {
                            areaNumber: apiSeat.Position.AreaNumber,
                            rowIndex: apiSeat.Position.RowIndex,
                            columnIndex: apiSeat.Position.ColumnIndex,
                        },
                    };
                    seatMap.set(`${seat.row}-${seat.number}`, seat);
                    return seat;
                })
            );

            // Post-process to link companion seats to wheelchair seats
            areaSeats.forEach(seat => {
                if (seat.type === 'companion') {
                    // A companion seat is usually next to a wheelchair seat.
                    // This logic assumes the wheelchair seat is immediately to the left or right.
                    const wheelchairSeat = seatMap.get(`${seat.row}-${seat.number - 1}`) || seatMap.get(`${seat.row}-${seat.number + 1}`);
                    if (wheelchairSeat && wheelchairSeat.type === 'wheelchair') {
                        seat.companionTo = wheelchairSeat.id;
                    }
                }
            });

            const rowMap = new Map<string, Seat[]>();
            areaSeats.forEach(seat => {
                if (!rowMap.has(seat.row)) {
                    rowMap.set(seat.row, []);
                }
                rowMap.get(seat.row)?.push(seat);
            });
            
            // Custom sort function for row identifiers
            const smartRowSort = (a: [string, any], b: [string, any]): number => {
                const rowA = a[0];
                const rowB = b[0];
                
                const numA = parseInt(rowA, 10);
                const numB = parseInt(rowB, 10);
                
                const isNumA = !isNaN(numA);
                const isNumB = !isNaN(numB);
                
                if (isNumA && isNumB) {
                    return numA - numB; // Sort numerically if both are numbers
                }
                // If one is a number and the other isn't, or both are strings, sort alphabetically
                return rowA.localeCompare(rowB);
            };

            const sortedRows = Array.from(rowMap.entries())
                .sort(smartRowSort)
                .map(([_, seats]) => {
                    return seats.sort((a, b) => a.number - b.number);
                });

            seatLayout.areas.push({
                name: apiArea.Description,
                rows: sortedRows
            });
        });

        return seatLayout;

    } catch (error) {
        console.error(`[VISTA] Failed to fetch or process seating layout for session ${sessionId}:`, error);
        return null;
    }
};

interface SetTicketsForOrderResponse {
    success: boolean;
    orderTotal?: number;
    errorMessage?: string;
}

/**
 * Sets selected seats and their corresponding tickets for an order.
 * This is used in a "seat-first" booking flow.
 */
export async function setTicketsForOrder(req: SetTicketsForOrderRequest): Promise<SetTicketsForOrderResponse> {
    
    const endpoint = `orders/${req.userSessionId}/sessions/${req.sessionId}/set-tickets`;
    
    const requestBody: SetTicketsRequest = {
        tickets: req.selectedSeats.map(seat => {
            // Re-map the plain object passed from the client action to ensure correct property names and types.
            const s = seat as any;
            const position = s.vistaPosition;
            const ticketTypeCode = s.ticketTypeCode;

            if (!position || !ticketTypeCode) {
                console.error("[VISTA] A selected seat is missing required Vista data:", seat);
                throw new Error("A selected seat is missing required Vista data.");
            }
            
            return {
                ticketDetails: {
                    ticketTypeCode: ticketTypeCode
                },
                seats: [{
                    areaNumber: position.areaNumber,
                    rowIndex: position.rowIndex,
                    columnIndex: position.columnIndex
                }]
            }
        })
    };

    console.log('[VISTA] setTicketsForOrder request body:', JSON.stringify(requestBody, null, 2));

    try {
        const response: SetTicketsResponse = await post(endpoint, requestBody);

        if (response.order && response.order.userSessionId) {
            console.log(`[VISTA] Seats successfully reserved for order ${response.order.userSessionId}`);
            return {
                success: true,
                orderTotal: response.order.orderTotalValueInCents / 100
            };
        } else {
             // Try to find an error message in the response if it exists
            const error = (response as any).ErrorDescription || 'Unknown error from set-tickets';
            console.error(`[VISTA] Failed to set tickets: ${error}`);
            return { success: false, errorMessage: error };
        }
    } catch (error) {
        const axiosError = error as AxiosError<any>;
        const errorMessage = axiosError.response?.data?.errors?.[0]?.description || axiosError.response?.data?.ErrorDescription || axiosError.message;
        console.error('[VISTA] Exception during setTicketsForOrder:', errorMessage);
        return { success: false, errorMessage: errorMessage || 'A server error occurred' };
    }
}


/**
 * Cancels an order associated with a user session.
 * @see https://connect.lookcinemas.com/WSVistaWebClient/api-docs/api-reference/v1/reference/order/cancel
 */
export async function cancelOrder(userSessionId: string): Promise<boolean> {
    if (!userSessionId) return false;

    console.log(`[VISTA] Cancelling order for user session ${userSessionId}`);
    try {
        const response: CancelOrderResponse = await post('orders/cancel', { UserSessionId : userSessionId });
        
        if (response.Result === 0) {
            console.log(`[VISTA] Order for session ${userSessionId} cancelled successfully.`);
            return true;
        } else {
            console.error(`[VISTA] Failed to cancel order for session ${userSessionId}:`, response.ErrorDescription);
            return false;
        }
    } catch (error) {
        console.error(`[VISTA] Exception when cancelling order for session ${userSessionId}:`, error);
        return false;
    }
}

/**
 * Fetches available concessions for a given cinema.
 * @param cinemaId The ID of the cinema.
 * @returns A promise that resolves to an array of Concession objects.
 */
export async function getConcessionsFromApi(cinemaId: string): Promise<Concession[]> {
    console.log(`[VISTA] Fetching concessions for cinema ${cinemaId}`);
    const endpoint = `RESTData.svc/cinemas/${cinemaId}/concessions`;
    
    try {
        const response: VistaConcessionsResponse = await get(endpoint);

        if (response.ResponseResult !== 0 || !response.ConcessionItems) {
            console.error(`[VISTA] Error fetching concessions: ${response.ErrorDescription}`);
            return [];
        }

        // Transform the API response into our application's Concession type
        return response.ConcessionItems.map(item => ({
            id: item.HeadOfficeItemCode || item.Id,
            name: item.Description,
            price: item.PriceInCents / 100,
            imageUrl: item.ImageUrl || 'https://placehold.co/200x200',
            dataAiHint: item.Description.toLowerCase().split(' ').slice(0, 2).join(' '),
        }));
    } catch (error) {
        console.error(`[VISTA] Exception fetching concessions for cinema ${cinemaId}:`, error);
        return []; // Return empty array on error
    }
}
