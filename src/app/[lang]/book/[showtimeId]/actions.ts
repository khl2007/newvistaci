
'use server';

import { getSeatingLayoutFromApi, setTicketsForOrder, createOrder as createOrderFromApi } from '@/lib/vista-api';
import type { SetTicketsForOrderRequest } from '@/lib/vista-api';

export async function refreshSeatingLayoutAction(cinemaId: string, sessionId: string) {
    try {
        const layout = await getSeatingLayoutFromApi(cinemaId, sessionId);
        return layout;
    } catch (error) {
        console.error("Error in refreshSeatingLayoutAction: ", error);
        return null;
    }
}


export async function setTicketsForOrderAction(req: SetTicketsForOrderRequest) {
    try {
        const result = await setTicketsForOrder(req);
        return result;
    } catch (error) {
        console.error("Error in setTicketsForOrderAction: ", error);
        // Ensure a serializable error object is returned
        if (error instanceof Error) {
            return { success: false, errorMessage: error.message };
        }
        return { success: false, errorMessage: 'An unknown error occurred' };
    }
}

export async function createOrderAction(cinemaId: string) {
    try {
        const userSessionId = await createOrderFromApi(cinemaId);
        return { success: true, userSessionId };
    } catch (error) {
        console.error("Error in createOrderAction: ", error);
        if (error instanceof Error) {
            return { success: false, errorMessage: error.message };
        }
        return { success: false, errorMessage: 'An unknown error occurred' };
    }
}
