
/**
 * @fileoverview A centralized client for making authenticated requests to the Vista API.
 * This will handle fetching and refreshing the access token as per OAuth 2.0 flow.
 */
import axios from 'axios';

// In a real application, these would be stored in .env.local
export const VISTA_API_BASE_URL = process.env.VISTA_API_URL || 'http://82.212.109.118/WSVistaWebClient/';
const VISTA_CLIENT_ID = process.env.VISTA_CLIENT_ID || 'YOUR_CLIENT_ID';
const VISTA_CLIENT_SECRET = process.env.VISTA_CLIENT_SECRET || 'YOUR_CLIENT_SECRET';

// A unique identifier for the client application, as per the documentation.
const VISTA_DEVICE_ID = 'grand-cinemas-web-app-v1';

// In-memory cache for the access token
let accessToken: string | null = null;
let tokenExpiry: Date | null = null;

/**
 * Simulates fetching a new access token from the Vista /token endpoint.
 * In a real app, this would make an actual fetch request.
 * @returns {Promise<string>} The access token.
 */
async function getVistaApiToken(): Promise<string> {
    console.log('[VISTA CLIENT] Requesting new access token...');
    // In a real scenario, you would use fetch to call the token endpoint:
    /*
    const response = await fetch(`${VISTA_API_BASE_URL}/token`, { // Note the full path to token endpoint
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            'grant_type': 'client_credentials',
            'client_id': VISTA_CLIENT_ID,
            'client_secret': VISTA_CLIENT_SECRET
        })
    });
    const data = await response.json();
    accessToken = data.access_token;
    // Set expiry to a time slightly before the actual 'expires_in' value
    tokenExpiry = new Date(new Date().getTime() + (data.expires_in - 60) * 1000);
    */

    // --- MOCK IMPLEMENTATION ---
    await new Promise(resolve => setTimeout(resolve, 200)); // Simulate network delay
    accessToken = `MOCK_TOKEN_${Date.now()}`;
    tokenExpiry = new Date(new Date().getTime() + 3540 * 1000); // Mock 59 minute expiry
    console.log('[VISTA CLIENT] New mock access token generated.');
    // --- END MOCK ---

    return accessToken;
}

/**
 * Gets a valid access token, fetching a new one if necessary.
 * @returns {Promise<string>} A valid access token.
 */
async function getValidToken(): Promise<string> {
    if (!accessToken || !tokenExpiry || new Date() >= tokenExpiry) {
        return getVistaApiToken();
    }
    console.log('[VISTA CLIENT] Using cached access token.');
    return accessToken;
}


// --- HTTP Method Wrappers ---

/**
 * Performs a POST request to the Vista API with authentication.
 * @param endpoint The API endpoint to call (e.g., '/api/order/add-tickets').
 * @param body The request body.
 * @returns The response JSON.
 */
export async function post(endpoint: string, body: unknown) {
    console.log(`[VISTA CLIENT] POST to ${endpoint}`);
    
    try {
        const response = await axios.post(`${VISTA_API_BASE_URL}${endpoint}`, body, {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'connectapitoken': '44712B24-A901-4A03-A591-C73FF04289A5'
            }
        });
        return response.data;
    } catch (error) {
         if (axios.isAxiosError(error)) {
            console.error(`[VISTA CLIENT] API error on POST ${endpoint}: ${error.response?.status} ${error.response?.statusText}`, error.response?.data);
        } else {
            console.error(`[VISTA CLIENT] Network or other error on POST ${endpoint}:`, error);
        }
        throw error;
    }
}

/**
 * Performs a GET request to the Vista API with authentication.
 * @param endpoint The API endpoint to call (e.g., '/api/schedule/films').
 * @param params Optional query parameters.
 * @returns The response JSON.
 */
export async function get(endpoint: string, params?: Record<string, string>) {
   
    const url = new URL(`${VISTA_API_BASE_URL}${endpoint}`);
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            url.searchParams.append(key, value);
        });
    }

    console.log(`[VISTA CLIENT] GET from ${url.toString()}`);
    
    try {
        const response = await axios.get(url.toString(), {
            headers: {
                'Accept': 'application/json',
                'connectapitoken': '44712B24-A901-4A03-A591-C73FF04289A5'
            }
        });
        return response.data;
    } catch(error) {
        if (axios.isAxiosError(error)) {
            console.error(`[VISTA CLIENT] API error on GET ${url.toString()}: ${error.response?.status} ${error.response?.statusText}`, error.response?.data);
        } else {
            console.error(`[VISTA CLIENT] Network or other error on GET ${url.toString()}:`, error);
        }
        throw error;
    }
}
